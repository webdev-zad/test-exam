import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data in reverse dependency order
  await prisma.auditLog.deleteMany();
  await prisma.blotterHearing.deleteMany();
  await prisma.blotterRecord.deleteMany();
  await prisma.officialReceipt.deleteMany();
  await prisma.documentRequest.deleteMany();
  await prisma.documentTemplate.deleteMany();
  await prisma.feeConfiguration.deleteMany();
  await prisma.barangayOfficial.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.resident.deleteMany();
  await prisma.household.deleteMany();
  await prisma.user.deleteMany();
  await prisma.barangay.deleteMany();

  const passwordHash = await bcrypt.hash('admin123', 12);
  const demoHash = await bcrypt.hash('demo123', 12);

  // 1. Super Admin
  const superAdmin = await prisma.user.create({
    data: {
      email: 'superadmin@bms.com',
      passwordHash,
      firstName: 'System',
      lastName: 'Administrator',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Super admin created');

  // 2. Demo Barangay
  const barangay = await prisma.barangay.create({
    data: {
      name: 'Barangay San Isidro',
      municipality: 'Quezon City',
      province: 'Metro Manila',
      region: 'NCR',
      barangayCode: 'BRGY-SANISI',
      address: '123 San Isidro Road, Quezon City, Metro Manila',
      contactNumber: '(02) 8123-4567',
      email: 'sanisidro@quezoncity.gov.ph',
      subscriptionPlan: 'PREMIUM',
      subscriptionStatus: 'ACTIVE',
      subscriptionStartDate: new Date(),
      subscriptionEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });
  console.log('✅ Demo barangay created');

  // 3. Demo Users
  const captain = await prisma.user.create({
    data: {
      email: 'juan.captain@sanisidro.gov.ph',
      passwordHash: demoHash,
      firstName: 'Juan',
      lastName: 'Dela Cruz',
      role: 'CAPTAIN',
      isActive: true,
      barangayId: barangay.id,
    },
  });

  const secretary = await prisma.user.create({
    data: {
      email: 'maria.secretary@sanisidro.gov.ph',
      passwordHash: demoHash,
      firstName: 'Maria',
      lastName: 'Santos',
      role: 'SECRETARY',
      isActive: true,
      barangayId: barangay.id,
    },
  });

  const cashier = await prisma.user.create({
    data: {
      email: 'pedro.cashier@sanisidro.gov.ph',
      passwordHash: demoHash,
      firstName: 'Pedro',
      lastName: 'Reyes',
      role: 'CASHIER',
      isActive: true,
      barangayId: barangay.id,
    },
  });
  console.log('✅ Demo users created');

  // 4. Households
  const householdData = [
    { houseNumber: '101', street: 'Rizal Street', purok: 'Purok 1' },
    { houseNumber: '205', street: 'Mabini Street', purok: 'Purok 1' },
    { houseNumber: '312', street: 'Bonifacio Avenue', purok: 'Purok 2' },
    { houseNumber: '418', street: 'Aguinaldo Drive', purok: 'Purok 3' },
    { houseNumber: '520', street: 'Luna Street', purok: 'Purok 3' },
    { houseNumber: '615', street: 'Del Pilar Road', purok: 'Purok 4' },
    { houseNumber: '722', street: 'Jacinto Lane', purok: 'Purok 5' },
    { houseNumber: '830', street: 'Silang Street', purok: 'Purok 6' },
    { houseNumber: '945', street: 'Plaridel Avenue', purok: 'Purok 6' },
    { houseNumber: '1050', street: 'Malolos Road', purok: 'Purok 7' },
  ];

  const households = [];
  for (const hh of householdData) {
    const household = await prisma.household.create({
      data: { ...hh, barangayId: barangay.id },
    });
    households.push(household);
  }
  console.log('✅ Households created');

  // 5. Residents
  const residentData = [
    { firstName: 'Roberto', lastName: 'Garcia', middleName: 'Santos', birthDate: new Date('1975-03-15'), birthPlace: 'Quezon City', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Carpenter', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234501', householdIdx: 0 },
    { firstName: 'Elena', lastName: 'Garcia', middleName: 'Reyes', birthDate: new Date('1978-07-22'), birthPlace: 'Manila', gender: 'FEMALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Homemaker', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234502', householdIdx: 0 },
    { firstName: 'Antonio', lastName: 'Mendoza', middleName: 'Cruz', birthDate: new Date('1968-11-08'), birthPlace: 'Bulacan', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Iglesia ni Cristo', occupation: 'Tricycle Driver', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234503', householdIdx: 1 },
    { firstName: 'Rosalinda', lastName: 'Villanueva', middleName: 'Bautista', birthDate: new Date('1982-01-30'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Teacher', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234504', householdIdx: 2 },
    { firstName: 'Ricardo', lastName: 'Aquino', middleName: 'Lim', birthDate: new Date('1960-05-12'), birthPlace: 'Pampanga', gender: 'MALE' as const, civilStatus: 'WIDOWED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Retired', educationalAttainment: 'Elementary Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234505', householdIdx: 3 },
    { firstName: 'Josefina', lastName: 'Ramos', middleName: 'Torres', birthDate: new Date('1990-09-18'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Born Again Christian', occupation: 'Nurse', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234506', householdIdx: 4 },
    { firstName: 'Fernando', lastName: 'Castillo', middleName: 'Navarro', birthDate: new Date('1985-12-03'), birthPlace: 'Rizal', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Electrician', educationalAttainment: 'Vocational', voterStatus: 'REGISTERED' as const, contactNumber: '09171234507', householdIdx: 5 },
    { firstName: 'Lourdes', lastName: 'Castillo', middleName: 'Flores', birthDate: new Date('1987-04-25'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Vendor', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234508', householdIdx: 5 },
    { firstName: 'Ernesto', lastName: 'Pascual', middleName: 'Dimaculangan', birthDate: new Date('1970-08-14'), birthPlace: 'Laguna', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Mechanic', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234509', householdIdx: 6 },
    { firstName: 'Gloria', lastName: 'Santiago', middleName: 'Magno', birthDate: new Date('1955-02-20'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'WIDOWED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Retired', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234510', householdIdx: 7 },
    { firstName: 'Miguel', lastName: 'Tan', middleName: 'Chua', birthDate: new Date('1992-06-10'), birthPlace: 'Manila', gender: 'MALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'IT Professional', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234511', householdIdx: 8 },
    { firstName: 'Angela', lastName: 'Dizon', middleName: 'Manalo', birthDate: new Date('1995-10-05'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Accountant', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234512', householdIdx: 9 },
    { firstName: 'Carlos', lastName: 'Bautista', middleName: 'Enriquez', birthDate: new Date('1980-03-28'), birthPlace: 'Cavite', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Iglesia ni Cristo', occupation: 'Security Guard', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234513', householdIdx: 1 },
    { firstName: 'Patricia', lastName: 'Ocampo', middleName: 'Luna', birthDate: new Date('1998-11-15'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Born Again Christian', occupation: 'Student', educationalAttainment: 'College Level', voterStatus: 'NOT_REGISTERED' as const, contactNumber: '09171234514', householdIdx: 2 },
    { firstName: 'Ramon', lastName: 'Espiritu', middleName: 'Galang', birthDate: new Date('1973-07-07'), birthPlace: 'Nueva Ecija', gender: 'MALE' as const, civilStatus: 'SEPARATED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Plumber', educationalAttainment: 'Vocational', voterStatus: 'REGISTERED' as const, contactNumber: '09171234515', householdIdx: 3 },
    { firstName: 'Teresita', lastName: 'Magbanua', middleName: 'Salazar', birthDate: new Date('1965-12-25'), birthPlace: 'Iloilo', gender: 'FEMALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Laundry Worker', educationalAttainment: 'Elementary Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234516', householdIdx: 4 },
    { firstName: 'Emmanuel', lastName: 'Soriano', middleName: 'Aguilar', birthDate: new Date('2000-04-02'), birthPlace: 'Quezon City', gender: 'MALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Call Center Agent', educationalAttainment: 'College Graduate', voterStatus: 'NOT_REGISTERED' as const, contactNumber: '09171234517', householdIdx: 6 },
    { firstName: 'Carmela', lastName: 'Hernandez', middleName: 'Valdez', birthDate: new Date('1988-08-19'), birthPlace: 'Batangas', gender: 'FEMALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Seamstress', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234518', householdIdx: 7 },
    { firstName: 'Danilo', lastName: 'Rivera', middleName: 'Pangilinan', birthDate: new Date('1977-01-11'), birthPlace: 'Tarlac', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Welder', educationalAttainment: 'Vocational', voterStatus: 'REGISTERED' as const, contactNumber: '09171234519', householdIdx: 8 },
    { firstName: 'Ligaya', lastName: 'Cruz', middleName: 'Bernal', birthDate: new Date('1993-05-30'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Muslim', occupation: 'Sales Associate', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234520', householdIdx: 9 },
    { firstName: 'Benjamin', lastName: 'Tolentino', middleName: 'Mercado', birthDate: new Date('1958-09-09'), birthPlace: 'Zambales', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Retired Policeman', educationalAttainment: 'College Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234521', householdIdx: 0 },
    { firstName: 'Maricel', lastName: 'Dela Pena', middleName: 'Guevarra', birthDate: new Date('2002-02-14'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Student', educationalAttainment: 'College Level', voterStatus: 'NOT_REGISTERED' as const, contactNumber: '09171234522', householdIdx: 1 },
    { firstName: 'Arturo', lastName: 'Francisco', middleName: 'Ignacio', birthDate: new Date('1984-06-17'), birthPlace: 'Bulacan', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Born Again Christian', occupation: 'Driver', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234523', householdIdx: 3 },
    { firstName: 'Corazon', lastName: 'Manansala', middleName: 'David', birthDate: new Date('1971-10-31'), birthPlace: 'Pampanga', gender: 'FEMALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Market Vendor', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234524', householdIdx: 4 },
    { firstName: 'Reynaldo', lastName: 'Navarro', middleName: 'Serrano', birthDate: new Date('1996-03-08'), birthPlace: 'Quezon City', gender: 'MALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Delivery Rider', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234525', householdIdx: 5 },
    { firstName: 'Imelda', lastName: 'Soriano', middleName: 'Cariño', birthDate: new Date('1962-07-04'), birthPlace: 'Pangasinan', gender: 'FEMALE' as const, civilStatus: 'WIDOWED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Sari-sari Store Owner', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234526', householdIdx: 7 },
    { firstName: 'Jose', lastName: 'Lapuz', middleName: 'Almario', birthDate: new Date('1989-12-20'), birthPlace: 'Quezon City', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Construction Worker', educationalAttainment: 'Vocational', voterStatus: 'REGISTERED' as const, contactNumber: '09171234527', householdIdx: 8 },
    { firstName: 'Stella', lastName: 'Villanueva', middleName: 'Corpuz', birthDate: new Date('1999-08-08'), birthPlace: 'Quezon City', gender: 'FEMALE' as const, civilStatus: 'SINGLE' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Barista', educationalAttainment: 'College Level', voterStatus: 'NOT_REGISTERED' as const, contactNumber: '09171234528', householdIdx: 9 },
    { firstName: 'Mario', lastName: 'Agustin', middleName: 'Lazaro', birthDate: new Date('1974-04-16'), birthPlace: 'Quezon City', gender: 'MALE' as const, civilStatus: 'MARRIED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Barangay Tanod', educationalAttainment: 'High School Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234529', householdIdx: 6 },
    { firstName: 'Felicidad', lastName: 'Gutierrez', middleName: 'Pineda', birthDate: new Date('1950-11-01'), birthPlace: 'Isabela', gender: 'FEMALE' as const, civilStatus: 'WIDOWED' as const, citizenship: 'Filipino', religion: 'Roman Catholic', occupation: 'Retired', educationalAttainment: 'Elementary Graduate', voterStatus: 'REGISTERED' as const, contactNumber: '09171234530', householdIdx: 0 },
  ];

  const residents = [];
  for (const r of residentData) {
    const { householdIdx, ...data } = r;
    const resident = await prisma.resident.create({
      data: { ...data, householdId: households[householdIdx].id, barangayId: barangay.id },
    });
    residents.push(resident);
  }

  // Set household heads (first resident of each household)
  const headMap = new Map<number, string>();
  for (let i = 0; i < residentData.length; i++) {
    const idx = residentData[i].householdIdx;
    if (!headMap.has(idx)) {
      headMap.set(idx, residents[i].id);
    }
  }
  for (const [idx, residentId] of headMap) {
    await prisma.household.update({
      where: { id: households[idx].id },
      data: { headResidentId: residentId },
    });
  }
  console.log('✅ 30 residents + 10 households created');

  // 6. Fee Configurations
  const fees = [
    { documentType: 'CLEARANCE' as const, amount: 50 },
    { documentType: 'RESIDENCY' as const, amount: 50 },
    { documentType: 'INDIGENCY' as const, amount: 0 },
    { documentType: 'GOOD_MORAL' as const, amount: 50 },
    { documentType: 'BUSINESS_PERMIT_ENDORSEMENT' as const, amount: 200 },
    { documentType: 'COHABITATION' as const, amount: 100 },
    { documentType: 'GUARDIANSHIP' as const, amount: 100 },
  ];
  for (const fee of fees) {
    await prisma.feeConfiguration.create({
      data: { ...fee, barangayId: barangay.id },
    });
  }
  console.log('✅ Fee configurations created');

  // 7. Document Requests
  const docRequests = [
    { controlNumber: 'CLR-2024-0001', residentId: residents[0].id, documentType: 'CLEARANCE' as const, purpose: 'Employment', status: 'RELEASED' as const, amountPaid: 50, orNumber: 'BRGY-2024-000001' },
    { controlNumber: 'RES-2024-0001', residentId: residents[1].id, documentType: 'RESIDENCY' as const, purpose: 'School Requirement', status: 'RELEASED' as const, amountPaid: 50, orNumber: 'BRGY-2024-000002' },
    { controlNumber: 'IND-2024-0001', residentId: residents[4].id, documentType: 'INDIGENCY' as const, purpose: 'Medical Assistance', status: 'RELEASED' as const, amountPaid: 0, orNumber: 'BRGY-2024-000003' },
    { controlNumber: 'CLR-2024-0002', residentId: residents[5].id, documentType: 'CLEARANCE' as const, purpose: 'Employment', status: 'READY' as const },
    { controlNumber: 'GMC-2024-0001', residentId: residents[10].id, documentType: 'GOOD_MORAL' as const, purpose: 'Scholarship Application', status: 'READY' as const },
    { controlNumber: 'BPE-2024-0001', residentId: residents[6].id, documentType: 'BUSINESS_PERMIT_ENDORSEMENT' as const, purpose: 'Business Permit Application', status: 'PROCESSING' as const },
    { controlNumber: 'RES-2024-0002', residentId: residents[11].id, documentType: 'RESIDENCY' as const, purpose: 'Bank Requirement', status: 'PROCESSING' as const },
    { controlNumber: 'CLR-2024-0003', residentId: residents[15].id, documentType: 'CLEARANCE' as const, purpose: 'Travel Requirement', status: 'PENDING' as const },
    { controlNumber: 'IND-2024-0002', residentId: residents[9].id, documentType: 'INDIGENCY' as const, purpose: 'Scholarship Application', status: 'PENDING' as const },
    { controlNumber: 'COH-2024-0001', residentId: residents[6].id, documentType: 'COHABITATION' as const, purpose: 'Legal Purposes', status: 'PENDING' as const },
  ];

  for (const doc of docRequests) {
    const { amountPaid, orNumber, ...data } = doc;
    await prisma.documentRequest.create({
      data: {
        ...data,
        barangayId: barangay.id,
        processedById: doc.status !== 'PENDING' ? secretary.id : undefined,
        releaseDate: doc.status === 'RELEASED' ? new Date() : undefined,
        amountPaid: amountPaid !== undefined ? amountPaid : undefined,
        orNumber: orNumber || undefined,
      },
    });
  }
  console.log('✅ 10 document requests created');

  // 8. Blotter Records
  const blotters = [
    { caseNumber: 'BLT-2024-0001', complainantId: residents[0].id, complainantName: 'Roberto Garcia', respondentId: residents[2].id, respondentName: 'Antonio Mendoza', incidentType: 'ORAL_DEFAMATION' as const, incidentDate: new Date('2024-01-15'), incidentLocation: 'Rizal Street, Purok 1', narrative: 'Complainant alleges that respondent uttered defamatory words in public.', status: 'SETTLED' as const, resolution: 'Both parties agreed to a mutual apology and signed an amicable settlement.' },
    { caseNumber: 'BLT-2024-0002', complainantId: residents[7].id, complainantName: 'Lourdes Castillo', respondentName: 'Unknown Person', incidentType: 'THEFT' as const, incidentDate: new Date('2024-02-20'), incidentLocation: 'Del Pilar Road, Purok 4', narrative: 'Complainant reports theft of personal belongings from their residence.', status: 'ESCALATED' as const },
    { caseNumber: 'BLT-2024-0003', complainantId: residents[14].id, complainantName: 'Ramon Espiritu', respondentId: residents[12].id, respondentName: 'Carlos Bautista', incidentType: 'PHYSICAL_INJURY' as const, incidentDate: new Date('2024-03-10'), incidentLocation: 'Bonifacio Avenue, Purok 2', narrative: 'Complainant sustained minor injuries during an altercation with respondent.', status: 'MEDIATED' as const, resolution: 'Respondent agreed to pay medical expenses. Both parties signed settlement.' },
    { caseNumber: 'BLT-2024-0004', complainantName: 'Ana Lilia Perez', respondentId: residents[8].id, respondentName: 'Ernesto Pascual', incidentType: 'DISTURBANCE_OF_PEACE' as const, incidentDate: new Date('2024-04-05'), incidentLocation: 'Jacinto Lane, Purok 5', narrative: 'Walk-in complainant reports excessive noise from respondent residence during nighttime.', status: 'ONGOING' as const },
    { caseNumber: 'BLT-2024-0005', complainantId: residents[17].id, complainantName: 'Carmela Hernandez', respondentName: 'Juan Reyes (non-resident)', incidentType: 'TRESPASSING' as const, incidentDate: new Date('2024-04-12'), incidentLocation: 'Silang Street, Purok 6', narrative: 'Complainant reports unauthorized entry into their property.', status: 'FILED' as const },
  ];

  for (const b of blotters) {
    await prisma.blotterRecord.create({
      data: {
        ...b,
        witnesses: JSON.parse('[]'),
        filedById: secretary.id,
        barangayId: barangay.id,
      },
    });
  }
  console.log('✅ 5 blotter records created');

  // 9. Barangay Officials
  const officials = [
    { fullName: 'Juan Dela Cruz', position: 'CAPTAIN' as const, residentId: undefined as string | undefined, committeeAssignment: 'Peace and Order' },
    { fullName: 'Roberto Garcia', position: 'KAGAWAD' as const, residentId: residents[0].id, committeeAssignment: 'Peace and Order' },
    { fullName: 'Antonio Mendoza', position: 'KAGAWAD' as const, residentId: residents[2].id, committeeAssignment: 'Infrastructure' },
    { fullName: 'Fernando Castillo', position: 'KAGAWAD' as const, residentId: residents[6].id, committeeAssignment: 'Health and Sanitation' },
    { fullName: 'Ernesto Pascual', position: 'KAGAWAD' as const, residentId: residents[8].id, committeeAssignment: 'Education' },
    { fullName: 'Danilo Rivera', position: 'KAGAWAD' as const, residentId: residents[18].id, committeeAssignment: 'Agriculture' },
    { fullName: 'Benjamin Tolentino', position: 'KAGAWAD' as const, residentId: residents[20].id, committeeAssignment: 'Budget and Finance' },
    { fullName: 'Mario Agustin', position: 'KAGAWAD' as const, residentId: residents[28].id, committeeAssignment: 'Environmental Protection' },
    { fullName: 'Maria Santos', position: 'SECRETARY' as const, committeeAssignment: undefined },
    { fullName: 'Pedro Reyes', position: 'TREASURER' as const, committeeAssignment: undefined },
    { fullName: 'Emmanuel Soriano', position: 'SK_CHAIRMAN' as const, residentId: residents[16].id, committeeAssignment: 'Youth Development' },
  ];

  for (const o of officials) {
    await prisma.barangayOfficial.create({
      data: {
        fullName: o.fullName,
        position: o.position,
        residentId: o.residentId || undefined,
        committeeAssignment: o.committeeAssignment || undefined,
        termStart: new Date('2023-07-01'),
        termEnd: new Date('2026-06-30'),
        isActive: true,
        barangayId: barangay.id,
      },
    });
  }
  console.log('✅ 11 barangay officials created');

  // 10. Official Receipts
  const receipts = [
    { orNumber: 'BRGY-2024-000001', payerId: residents[0].id, payerName: 'Roberto Garcia', purpose: 'Barangay Clearance', amount: 50, paymentMethod: 'CASH' as const },
    { orNumber: 'BRGY-2024-000002', payerId: residents[1].id, payerName: 'Elena Garcia', purpose: 'Certificate of Residency', amount: 50, paymentMethod: 'CASH' as const },
    { orNumber: 'BRGY-2024-000003', payerId: residents[4].id, payerName: 'Ricardo Aquino', purpose: 'Certificate of Indigency', amount: 0, paymentMethod: 'CASH' as const },
    { orNumber: 'BRGY-2024-000004', payerName: 'Ana Lilia Perez', purpose: 'Barangay Clearance', amount: 50, paymentMethod: 'GCASH' as const },
    { orNumber: 'BRGY-2024-000005', payerId: residents[10].id, payerName: 'Miguel Tan', purpose: 'Barangay Clearance', amount: 50, paymentMethod: 'MAYA' as const },
  ];

  for (const r of receipts) {
    await prisma.officialReceipt.create({
      data: {
        ...r,
        issuedById: cashier.id,
        barangayId: barangay.id,
      },
    });
  }
  console.log('✅ 5 official receipts created');

  // 11. Default Document Templates
  const templateBase = (title: string, body: string) => `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
  @page { size: A4; margin: 1in; }
  body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; }
  .header { text-align: center; margin-bottom: 20px; }
  .header h4 { margin: 2px 0; font-weight: normal; }
  .header h2 { margin: 10px 0; }
  .title { text-align: center; margin: 30px 0; font-size: 16pt; font-weight: bold; text-decoration: underline; }
  .body { text-align: justify; margin: 20px 0; }
  .body p { text-indent: 40px; margin: 10px 0; }
  .signature { margin-top: 60px; text-align: center; }
  .signature .name { font-weight: bold; text-decoration: underline; }
  .footer { margin-top: 40px; font-size: 9pt; text-align: center; color: #666; }
  .control { position: absolute; top: 1in; right: 1in; font-size: 9pt; color: #333; }
</style></head><body>
<div class="control">Control No.: {{CONTROL_NUMBER}}</div>
<div class="header">
  <h4>Republic of the Philippines</h4>
  <h4>{{PROVINCE}}</h4>
  <h4>{{MUNICIPALITY}}</h4>
  <h2>{{BARANGAY_NAME}}</h2>
  <h4>Office of the Punong Barangay</h4>
</div>
<div class="title">${title}</div>
<div class="body">${body}</div>
<div class="signature">
  <p class="name">{{CAPTAIN_NAME}}</p>
  <p>Punong Barangay</p>
</div>
<div class="footer">
  <p>OR No.: {{OR_NUMBER}} | Date Issued: {{DATE_ISSUED}}</p>
  <p>This document is valid for six (6) months from the date of issuance.</p>
</div>
</body></html>`;

  const templates = [
    { documentType: 'CLEARANCE' as const, htmlTemplate: templateBase('BARANGAY CLEARANCE', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, and a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, is known to be of good moral character and has no pending case or derogatory record filed in this Barangay.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'RESIDENCY' as const, htmlTemplate: templateBase('CERTIFICATE OF RESIDENCY', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, is a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'INDIGENCY' as const, htmlTemplate: templateBase('CERTIFICATE OF INDIGENCY', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, and a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, belongs to an indigent family in this Barangay.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'GOOD_MORAL' as const, htmlTemplate: templateBase('CERTIFICATE OF GOOD MORAL CHARACTER', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, and a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, is known to be of GOOD MORAL CHARACTER and has no pending case or derogatory record filed in this Barangay.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'BUSINESS_PERMIT_ENDORSEMENT' as const, htmlTemplate: templateBase('BUSINESS PERMIT ENDORSEMENT', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, and a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, is hereby endorsed for the issuance/renewal of a Business Permit.</p><p>This endorsement is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'COHABITATION' as const, htmlTemplate: templateBase('CERTIFICATE OF COHABITATION', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, Filipino citizen, and a resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, is cohabiting with his/her partner as husband and wife without the benefit of marriage.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
    { documentType: 'GUARDIANSHIP' as const, htmlTemplate: templateBase('CERTIFICATE OF GUARDIANSHIP', '<p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <strong>{{RESIDENT_NAME}}</strong>, of legal age, {{CIVIL_STATUS}}, Filipino citizen, and a bonafide resident of {{ADDRESS}}, {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}, is the legal guardian of the minor child/children under his/her care.</p><p>This certification is being issued upon the request of the above-named person for <strong>{{PURPOSE}}</strong> purposes.</p><p>Issued this {{DATE_ISSUED}} at {{BARANGAY_NAME}}, {{MUNICIPALITY}}, {{PROVINCE}}.</p>') },
  ];

  for (const t of templates) {
    await prisma.documentTemplate.create({
      data: { ...t, isActive: true, barangayId: barangay.id },
    });
  }
  console.log('✅ 7 document templates created');

  console.log('\n🎉 Seeding complete!');
  console.log('  Super Admin: superadmin@bms.com / admin123');
  console.log('  Captain: juan.captain@sanisidro.gov.ph / demo123');
  console.log('  Secretary: maria.secretary@sanisidro.gov.ph / demo123');
  console.log('  Cashier: pedro.cashier@sanisidro.gov.ph / demo123');
  console.log('  Barangay Code: BRGY-SANISI');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
