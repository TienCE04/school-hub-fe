export interface StudentProfile {
  phone: string;
  birthDate: string;
  emailPersonal: string;
  nameSchool: string;
  nameClass: string;
  major: string;
  department: string;
  title: string;
  story: string;
}

export const emptyProfile: StudentProfile = {
  phone: '',
  birthDate: '',
  emailPersonal: '',
  nameSchool: '',
  nameClass: '',
  major: '',
  department: '',
  title: '',
  story: '',
};
