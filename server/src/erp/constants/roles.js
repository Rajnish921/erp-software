const ERP_ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  SCHOOL_ADMIN: 'SCHOOL_ADMIN',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
});

const ALL_ERP_ROLES = Object.freeze(Object.values(ERP_ROLES));
const SCHOOL_SCOPED_ROLES = Object.freeze([
  ERP_ROLES.SCHOOL_ADMIN,
  ERP_ROLES.TEACHER,
  ERP_ROLES.STUDENT,
]);

const ROLE_PERMISSIONS = Object.freeze({
  [ERP_ROLES.SUPER_ADMIN]: ['*'],
  [ERP_ROLES.SCHOOL_ADMIN]: [
    'school.dashboard.view',
    'school.settings.view',
    'school.teachers.manage',
    'school.admissions.manage',
    'school.students.manage',
    'school.academics.manage',
    'school.departments.manage',
    'school.timetable.manage',
    'school.attendance.manage',
    'school.exams.manage',
    'school.marksheets.manage',
    'school.finance.manage',
    'school.leaves.manage',
    'school.announcements.manage',
    'school.support.manage',
  ],
  [ERP_ROLES.TEACHER]: [
    'teacher.dashboard.view',
    'teacher.profile.manage',
    'teacher.timetable.view',
    'teacher.attendance.manage',
    'teacher.attendance.self',
    'teacher.fees.view',
    'teacher.marksheets.manage',
    'teacher.leaves.approve',
    'teacher.leaves.request',
    'teacher.announcements.view',
    'teacher.support.create',
  ],
  [ERP_ROLES.STUDENT]: [
    'student.dashboard.view',
    'student.profile.view',
    'student.timetable.view',
    'student.attendance.view',
    'student.marksheets.view',
    'student.fees.view',
    'student.fees.pay',
    'student.receipts.download',
    'student.leaves.request',
    'student.announcements.view',
    'student.support.create',
  ],
});

const SCHOOL_STATUSES = Object.freeze(['pending', 'active', 'suspended', 'inactive']);
const USER_STATUSES = Object.freeze(['active', 'inactive', 'suspended']);
const SUBSCRIPTION_STATUSES = Object.freeze([
  'trial',
  'active',
  'past_due',
  'suspended',
  'cancelled',
  'expired',
]);
const BILLING_CYCLES = Object.freeze(['monthly', 'yearly', 'custom']);
const GENDERS = Object.freeze(['male', 'female', 'other']);
const TEACHER_STATUSES = Object.freeze(['active', 'inactive', 'on_leave', 'resigned', 'suspended']);
const STUDENT_STATUSES = Object.freeze(['active', 'inactive', 'graduated', 'transferred', 'suspended']);
const ADMISSION_STATUSES = Object.freeze(['submitted', 'under_review', 'approved', 'rejected', 'enrolled']);
const ADMISSION_SOURCES = Object.freeze(['online', 'walk_in', 'admin']);
const ADMISSION_DOCUMENT_TYPES = Object.freeze([
  'birth_certificate',
  'transfer_certificate',
  'previous_marksheet',
  'id_proof',
  'passport_photo',
  'address_proof',
  'other',
]);

module.exports = {
  ERP_ROLES,
  ALL_ERP_ROLES,
  SCHOOL_SCOPED_ROLES,
  ROLE_PERMISSIONS,
  SCHOOL_STATUSES,
  USER_STATUSES,
  SUBSCRIPTION_STATUSES,
  BILLING_CYCLES,
  GENDERS,
  TEACHER_STATUSES,
  STUDENT_STATUSES,
  ADMISSION_STATUSES,
  ADMISSION_SOURCES,
  ADMISSION_DOCUMENT_TYPES,
};
