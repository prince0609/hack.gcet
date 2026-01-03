import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dayflow.com' },
    update: {},
    create: {
      employeeId: 'EMP001',
      email: 'admin@dayflow.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      isVerified: true,
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          phone: '+1234567890',
          department: 'Management',
          designation: 'Administrator',
          dateOfJoining: new Date('2024-01-01'),
        },
      },
      salary: {
        create: {
          basicSalary: 100000,
          hra: 20000,
          allowances: {
            transport: 5000,
            medical: 3000,
            total: 8000,
          },
          deductions: {
            pf: 12000,
            tax: 15000,
            total: 27000,
          },
          netSalary: 101000,
        },
      },
    },
  });

  // Create HR user
  const hrPassword = await bcrypt.hash('hr123', 12);
  const hr = await prisma.user.upsert({
    where: { email: 'hr@dayflow.com' },
    update: {},
    create: {
      employeeId: 'EMP002',
      email: 'hr@dayflow.com',
      passwordHash: hrPassword,
      role: 'HR',
      isVerified: true,
      profile: {
        create: {
          firstName: 'HR',
          lastName: 'Manager',
          phone: '+1234567891',
          department: 'Human Resources',
          designation: 'HR Manager',
          dateOfJoining: new Date('2024-01-15'),
        },
      },
      salary: {
        create: {
          basicSalary: 80000,
          hra: 16000,
          allowances: {
            transport: 4000,
            medical: 2000,
            total: 6000,
          },
          deductions: {
            pf: 9600,
            tax: 12000,
            total: 21600,
          },
          netSalary: 74400,
        },
      },
    },
  });

  // Create sample employees
  const employees = [
    {
      employeeId: 'EMP003',
      email: 'john.doe@dayflow.com',
      firstName: 'John',
      lastName: 'Doe',
      department: 'Engineering',
      designation: 'Software Engineer',
      basicSalary: 60000,
      hra: 12000,
    },
    {
      employeeId: 'EMP004',
      email: 'jane.smith@dayflow.com',
      firstName: 'Jane',
      lastName: 'Smith',
      department: 'Marketing',
      designation: 'Marketing Manager',
      basicSalary: 70000,
      hra: 14000,
    },
    {
      employeeId: 'EMP005',
      email: 'bob.johnson@dayflow.com',
      firstName: 'Bob',
      lastName: 'Johnson',
      department: 'Sales',
      designation: 'Sales Executive',
      basicSalary: 55000,
      hra: 11000,
    },
    {
      employeeId: 'EMP006',
      email: 'alice.williams@dayflow.com',
      firstName: 'Alice',
      lastName: 'Williams',
      department: 'Engineering',
      designation: 'Senior Developer',
      basicSalary: 75000,
      hra: 15000,
    },
    {
      employeeId: 'EMP007',
      email: 'charlie.brown@dayflow.com',
      firstName: 'Charlie',
      lastName: 'Brown',
      department: 'Finance',
      designation: 'Accountant',
      basicSalary: 50000,
      hra: 10000,
    },
  ];

  for (const emp of employees) {
    const password = await bcrypt.hash('employee123', 12);
    const user = await prisma.user.upsert({
      where: { email: emp.email },
      update: {},
      create: {
        employeeId: emp.employeeId,
        email: emp.email,
        passwordHash: password,
        role: 'EMPLOYEE',
        isVerified: true,
        profile: {
          create: {
            firstName: emp.firstName,
            lastName: emp.lastName,
            phone: `+1234567${Math.floor(Math.random() * 1000)}`,
            department: emp.department,
            designation: emp.designation,
            dateOfJoining: new Date('2024-02-01'),
            reportingManagerId: admin.id,
          },
        },
        salary: {
          create: {
            basicSalary: emp.basicSalary,
            hra: emp.hra,
            allowances: {
              transport: 3000,
              medical: 1500,
              total: 4500,
            },
            deductions: {
              pf: emp.basicSalary * 0.12,
              tax: emp.basicSalary * 0.1,
              total: emp.basicSalary * 0.22,
            },
            netSalary:
              emp.basicSalary +
              emp.hra +
              4500 -
              emp.basicSalary * 0.22,
          },
        },
      },
    });

    // Create sample attendance for last 7 days
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const checkinTime = new Date(date);
      checkinTime.setHours(9, Math.floor(Math.random() * 30), 0, 0);

      const checkoutTime = new Date(date);
      checkoutTime.setHours(18, Math.floor(Math.random() * 30), 0, 0);

      const totalHours = (checkoutTime.getTime() - checkinTime.getTime()) / (1000 * 60 * 60);

      await prisma.attendance.upsert({
        where: {
          userId_date: {
            userId: user.id,
            date,
          },
        },
        update: {},
        create: {
          userId: user.id,
          date,
          checkinTime,
          checkoutTime,
          totalHours,
          status: totalHours >= 6 ? 'PRESENT' : 'HALF_DAY',
        },
      });
    }

    // Create sample leave requests
    if (Math.random() > 0.5) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 7);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 2);

      await prisma.leave.create({
        data: {
          userId: user.id,
          type: 'PAID',
          startDate,
          endDate,
          remarks: 'Family vacation',
          status: 'PENDING',
        },
      });
    }
  }

  console.log('✅ Database seeded successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin: admin@dayflow.com / admin123');
  console.log('HR: hr@dayflow.com / hr123');
  console.log('Employee: john.doe@dayflow.com / employee123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

