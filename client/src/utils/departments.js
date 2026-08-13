export const GASC_DEPARTMENT_CATEGORIES = [
  {
    category: "Aided UG Programmes",
    departments: [
      "B.A. Tamil (Aided)",
      "B.A. English (Aided)",
      "B.A. Economics",
      "B.Sc. Mathematics (Aided)",
      "B.Sc. Physics (Aided)",
      "B.Sc. Chemistry (Aided)",
      "B.Sc. Botany",
      "B.Sc. Computer Science (Aided)",
      "B.B.A. (Aided)",
      "B.Com (Aided)",
    ]
  },
  {
    category: "Aided PG Programmes",
    departments: [
      "M.A. Tamil (Aided)",
      "M.A. English (Aided)",
      "M.A. Economics",
      "M.Sc. Mathematics (Aided)",
      "M.Com (Aided)",
      "M.C.A. (Master of Computer Applications)",
    ]
  },
  {
    category: "Unaided UG Programmes",
    departments: [
      "B.Sc. Computer Technology (B.Sc CT)",
      "B.Sc. Internet of Things (B.Sc IoT)",
      "B.Sc. Artificial Intelligence & ML (B.Sc AI & ML)",
      "B.Sc. CS & AIDS (AI & Data Science)",
      "B.C.A. (Bachelor of Computer Applications)",
      "B.Sc. Computer Science (B.Sc CS)",
      "B.Sc. Information Technology (B.Sc IT)",
      "B.A. Tamil (Unaided)",
      "B.A. English (Unaided)",
      "B.Com (General)",
      "B.Com CA (Computer Applications)",
      "B.Com PA (Professional Accounting)",
      "B.Com BI (Banking & Insurance)",
      "B.Com IT (Information Technology)",
      "B.Com BA (Business Analytics)",
      "B.Sc. Chemistry (Unaided)",
      "B.Sc. Physics (Unaided)",
      "B.Sc. Political Science",
    ]
  },
  {
    category: "Unaided PG Programmes",
    departments: [
      "M.Sc. Chemistry",
      "M.Sc. Physics",
      "M.Sc. Computer Science (M.Sc CS)",
      "M.Sc. Information Technology (M.Sc IT)",
      "M.B.A. (Master of Business Administration)",
      "M.A. Tamil (Unaided)",
      "M.A. English (Unaided)",
    ]
  }
];

export const ALL_GASC_DEPARTMENTS = GASC_DEPARTMENT_CATEGORIES.flatMap(cat => cat.departments);
