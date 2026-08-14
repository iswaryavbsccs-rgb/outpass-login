import unittest
import json
from app import app, db

class OutpassWorkflowTestCase(unittest.TestCase):

    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True

    def test_01_health_and_demo_users(self):
        # 1. Health check
        response = self.app.get('/api/health')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data.get('status'), 'online')

        # 2. Demo users check (Seeding verification)
        response = self.app.get('/api/auth/demo-users')
        self.assertEqual(response.status_code, 200)
        users = json.loads(response.data)
        self.assertTrue(len(users) >= 3)
        roles = [u.get('role') for u in users]
        self.assertIn('student', roles)
        self.assertIn('hod', roles)
        self.assertIn('principal', roles)

    def test_02_authentication(self):
        # Student login
        res = self.app.post('/api/auth/login', json={'identifier': '22UCS045', 'password': 'password123'})
        self.assertEqual(res.status_code, 200)
        student_data = json.loads(res.data)
        self.assertIn('token', student_data)
        self.assertEqual(student_data['role'], 'student')

        # HOD login
        res = self.app.post('/api/auth/login', json={'identifier': 'HOD-CS-01', 'password': 'password123'})
        self.assertEqual(res.status_code, 200)
        hod_data = json.loads(res.data)
        self.assertIn('token', hod_data)
        self.assertEqual(hod_data['role'], 'hod')

        # Principal login
        res = self.app.post('/api/auth/login', json={'identifier': 'PRIN-GASC-01', 'password': 'password123'})
        self.assertEqual(res.status_code, 200)
        prin_data = json.loads(res.data)
        self.assertIn('token', prin_data)
        self.assertEqual(prin_data['role'], 'principal')

    def test_03_full_outpass_workflow_and_security(self):
        # 1. Login Student
        res = self.app.post('/api/auth/login', json={'identifier': '22UCS045', 'password': 'password123'})
        student_token = json.loads(res.data)['token']
        headers_student = {'Authorization': f'Bearer {student_token}'}

        # 2. Login HOD
        res = self.app.post('/api/auth/login', json={'identifier': 'HOD-CS-01', 'password': 'password123'})
        hod_token = json.loads(res.data)['token']
        headers_hod = {'Authorization': f'Bearer {hod_token}'}

        # 3. Login Principal
        res = self.app.post('/api/auth/login', json={'identifier': 'PRIN-GASC-01', 'password': 'password123'})
        prin_token = json.loads(res.data)['token']
        headers_prin = {'Authorization': f'Bearer {prin_token}'}

        # 4. Student creates Outpass Request
        outpass_payload = {
            'studentName': 'K. Vigneshwaran',
            'rollNumber': '22UCS045',
            'department': 'B.Sc. Computer Science (B.Sc CS)',
            'classGroup': '3rd Year B.Sc CS',
            'outpassType': 'Home Visit',
            'reason': 'Family function attendance in Erode',
            'destination': 'Erode Main Road',
            'departureTime': '2026-08-15T09:00',
            'expectedReturnTime': '2026-08-16T18:00',
            'parentName': 'R. Kaliappan',
            'parentContact': '+91 94432 98765',
            'parentDetails': 'Father / Farmer'
        }
        res = self.app.post('/api/outpasses', json=outpass_payload, headers=headers_student)
        self.assertEqual(res.status_code, 201)
        created_pass = json.loads(res.data)
        outpass_id = created_pass['outpassId']
        self.assertIn(created_pass['status'], ['PENDING_HOD', 'Pending HOD Approval'])
        self.assertIsNotNone(created_pass.get('student_id'))

        # 5. SECURITY CHECK: Student cannot approve request
        res = self.app.put(f'/api/outpasses/{outpass_id}/hod-review', json={'decision': 'APPROVED'}, headers=headers_student)
        self.assertEqual(res.status_code, 403)

        # 6. SECURITY CHECK: Principal cannot approve BEFORE HOD approval
        res = self.app.put(f'/api/outpasses/{outpass_id}/principal-review', json={'decision': 'APPROVED'}, headers=headers_prin)
        self.assertEqual(res.status_code, 400)
        error_msg = json.loads(res.data)['message']
        self.assertIn('Principal cannot review outpass before HOD approval', error_msg)

        # 7. HOD Approves Request
        hod_review_payload = {
            'decision': 'APPROVED',
            'remarks': 'Verified parent contact. Request approved by HOD.',
            'signature': 'Dr. A. V. Ramasamy [HOD Digital Signature - CS Dept]'
        }
        res = self.app.put(f'/api/outpasses/{outpass_id}/hod-review', json=hod_review_payload, headers=headers_hod)
        self.assertEqual(res.status_code, 200)
        hod_approved_pass = json.loads(res.data)
        self.assertIn(hod_approved_pass['status'], ['PENDING_PRINCIPAL', 'Pending Principal Approval'])
        self.assertEqual(hod_approved_pass['hodApproval']['status'], 'APPROVED')

        # 8. Principal Approves Request
        prin_review_payload = {
            'decision': 'APPROVED',
            'remarks': 'Final sanction granted by Executive Principal.',
            'signature': 'Dr. V. Thiagarasu [Principal Executive Seal - GASC 1968]'
        }
        res = self.app.put(f'/api/outpasses/{outpass_id}/principal-review', json=prin_review_payload, headers=headers_prin)
        self.assertEqual(res.status_code, 200)
        final_pass = json.loads(res.data)
        self.assertEqual(final_pass['status'], 'APPROVED')
        self.assertEqual(final_pass['principalApproval']['status'], 'APPROVED')
        self.assertTrue(final_pass['qrCodeData'].startswith('GASC-VERIFY'))

        # 9. Verify Ticket retrieval
        res = self.app.get(f'/api/outpasses/{outpass_id}', headers=headers_student)
        self.assertEqual(res.status_code, 200)
        ticket = json.loads(res.data)
        self.assertEqual(ticket['studentName'], 'K. Vigneshwaran')
        self.assertEqual(ticket['rollNumber'], '22UCS045')
        self.assertEqual(ticket['department'], 'B.Sc. Computer Science (B.Sc CS)')
        self.assertEqual(ticket['hodApproval']['approvedBy'], 'Dr. A. V. Ramasamy')
        self.assertEqual(ticket['principalApproval']['approvedBy'], 'Dr. V. Thiagarasu')

if __name__ == '__main__':
    unittest.main()
