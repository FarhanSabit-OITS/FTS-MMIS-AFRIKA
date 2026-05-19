# Comprehensive Entity List & Complete Schema Design

\#\# 🏗️ \*\*Enhanced Entity Classification & Hierarchy\*\*

\#\#\# \*\*Core Foundation Entities\*\*

\#\#\#\# \*\*1. Geolocation Hierarchy\*\*  
\`\`\`typescript  
// Base Geolocation Entity  
Geolocation (Base)  
├── Country  
├── Region  
├── District  
├── City  
├── Municipality  
└── Market  
\`\`\`

\#\#\#\# \*\*2. User Hierarchy\*\*  
\`\`\`typescript  
// Base User Entity  
User (Base)  
├── System Users (Admin)  
│   ├── SuperAdmin  
│   ├── NationalAdmin  
│   ├── RegionalAdmin  
│   ├── DistrictAdmin  
│   ├── CityAdmin  
│   └── MarketMaster  
├── Market Employees  
│   ├── GateOfficer  
│   ├── RevenueCollector  
│   ├── HealthInspector  
│   ├── SecurityOfficer  
│   └── StockClerk  
└── Market Stakeholders  
    ├── ShopOwner  
    ├── Vendor  
    ├── Supplier  
    └── Customer  
\`\`\`

\#\#\#\# \*\*3. Category System (Polymorphic)\*\*  
\`\`\`typescript  
// Universal Category Entity  
Category (Base)  
├── Market Categories  
│   ├── MarketType (Public/Private)  
│   ├── MarketSize (Small/Medium/Large)  
│   ├── MarketSpecialization (Electronics, Furniture, Clothing, Food, etc.)  
│   └── MarketStatus (Operational/Under Maintenance/Closed)  
├── Product Categories  
│   ├── Electronics  
│   │   ├── Mobile Phones  
│   │   ├── Computers  
│   │   └── Home Appliances  
│   ├── Furniture  
│   ├── Clothing  
│   └── Food & Groceries  
├── Document Categories  
│   ├── Invoice  
│   ├── Report  
│   ├── KYC Document  
│   ├── License  
│   └── Certificate  
├── User Categories  
│   ├── UserType  
│   ├── PrivilegeLevel  
│   └── Department  
├── Location Categories  
│   ├── Urban/Rural  
│   ├── Commercial/Residential  
│   └── Zone Type  
├── Shop Categories  
│   ├── ShopType  
│   ├── BusinessSize  
│   └── Specialty  
├── Role Categories  
│   ├── SystemRoles  
│   ├── BusinessRoles  
│   └── AdministrativeRoles  
├── Permission Categories  
│   ├── Module-Based  
│   ├── Action-Based  
│   └── Data-Based  
├── Token Categories  
│   ├── GateEntry  
│   ├── Payment  
│   ├── Access  
│   └── Verification  
├── Vehicle Categories  
│   ├── Truck  
│   ├── Van  
│   ├── Car  
│   └── Motorcycle  
└── Employee Categories  
    ├── GovernmentEmployee  
    ├── ContractEmployee  
    ├── PermanentEmployee  
    └── TemporaryEmployee  
\`\`\`

\#\# 🗃️ \*\*Complete Entity Schema with TypeORM\*\*

\#\#\# \*\*1. Core Foundation Entities\*\*

\`\`\`typescript  
// src/entities/core/Geolocation.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, Tree, TreeChildren, TreeParent, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('geolocations')  
@Tree('closure-table')  
export class Geolocation {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 100 })  
  name: string;

  @Column({ type: 'varchar', length: 20, unique: true })  
  code: string;

  @Column({ type: 'varchar', length: 50 })  
  type: string; // 'country', 'region', 'district', 'city', 'municipality', 'market'

  @Column({ type: 'varchar', length: 100, default: 'Uganda' })  
  country: string;

  @Column({ type: 'varchar', length: 50 })  
  timezone: string;

  @Column({ type: 'geometry', srid: 4326, nullable: true })  
  coordinates: any;

  @Column({ type: 'int', nullable: true })  
  population: number;

  @Column({ type: 'jsonb', nullable: true })  
  metadata: any;

  @TreeChildren()  
  children: Geolocation\[\];

  @TreeParent()  
  parent: Geolocation;

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\`\`\`typescript  
// src/entities/core/User.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { UserProfile } from './UserProfile.entity';  
import { UserRole } from '../auth/UserRole.entity';  
import { Geolocation } from './Geolocation.entity';

export enum UserStatus {  
  ACTIVE \= 'active',  
  INACTIVE \= 'inactive',  
  SUSPENDED \= 'suspended',  
  PENDING \= 'pending'  
}

@Entity('users')  
export class User {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })  
  username: string;

  @Column({ type: 'varchar', length: 100, unique: true })  
  email: string;

  @Column({ type: 'varchar', length: 255 })  
  passwordHash: string;

  @Column({ type: 'varchar', length: 50 })  
  userType: string; // 'super\_admin', 'national\_admin', 'vendor', 'shop\_owner', etc.

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.PENDING })  
  status: UserStatus;

  @Column({ type: 'boolean', default: true })  
  isActive: boolean;

  @Column({ type: 'varchar', length: 32, nullable: true })  
  mfaSecret: string;

  @Column({ type: 'boolean', default: false })  
  mfaEnabled: boolean;

  @Column({ type: 'timestamptz', nullable: true })  
  lastLogin: Date;

  @Column({ type: 'boolean', default: false })  
  mustChangePassword: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })  
  profileImageUrl: string;

  @ManyToOne(() \=\> Geolocation, { nullable: true })  
  assignedLocation: Geolocation;

  @Column({ nullable: true })  
  assignedLocationId: string;

  @OneToOne(() \=\> UserProfile, profile \=\> profile.user)  
  profile: UserProfile;

  @OneToMany(() \=\> UserRole, userRole \=\> userRole.user)  
  userRoles: UserRole\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\`\`\`typescript  
// src/entities/core/Category.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, Tree, TreeChildren, TreeParent, CreateDateColumn } from 'typeorm';

@Entity('categories')  
@Tree('closure-table')  
export class Category {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 100 })  
  name: string;

  @Column({ type: 'varchar', length: 50 })  
  type: string; // 'market', 'product', 'document', 'user', 'shop', 'role', 'permission', 'token', 'vehicle', 'employee'

  @Column({ type: 'varchar', length: 50, unique: true })  
  code: string;

  @Column({ type: 'text', nullable: true })  
  description: string;

  @Column({ type: 'jsonb', nullable: true })  
  metadata: any;

  @Column({ type: 'boolean', default: true })  
  isActive: boolean;

  @TreeChildren()  
  children: Category\[\];

  @TreeParent()  
  parent: Category;

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;  
}  
\`\`\`

\#\#\# \*\*2. System Administration Entities\*\*

\`\`\`typescript  
// src/entities/auth/Role.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn } from 'typeorm';  
import { UserRole } from './UserRole.entity';  
import { RolePermission } from './RolePermission.entity';  
import { Category } from '../core/Category.entity';

@Entity('roles')  
export class Role {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })  
  name: string;

  @Column({ type: 'text', nullable: true })  
  description: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  category: Category;

  @Column({ nullable: true })  
  categoryId: string;

  @Column({ type: 'boolean', default: false })  
  isSystemRole: boolean;

  @Column({ type: 'boolean', default: true })  
  isActive: boolean;

  @OneToMany(() \=\> UserRole, userRole \=\> userRole.role)  
  userRoles: UserRole\[\];

  @OneToMany(() \=\> RolePermission, rolePermission \=\> rolePermission.role)  
  rolePermissions: RolePermission\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;  
}  
\`\`\`

\`\`\`typescript  
// src/entities/auth/Permission.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn } from 'typeorm';  
import { RolePermission } from './RolePermission.entity';  
import { Category } from '../core/Category.entity';

@Entity('permissions')  
export class Permission {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })  
  name: string;

  @Column({ type: 'varchar', length: 50, unique: true })  
  code: string;

  @Column({ type: 'text', nullable: true })  
  description: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  category: Category;

  @Column({ nullable: true })  
  categoryId: string;

  @Column({ type: 'varchar', length: 50 })  
  module: string;

  @Column({ type: 'varchar', length: 50 })  
  action: string;

  @Column({ type: 'jsonb', nullable: true })  
  constraints: any;

  @OneToMany(() \=\> RolePermission, rolePermission \=\> rolePermission.permission)  
  rolePermissions: RolePermission\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;  
}  
\`\`\`

\#\#\# \*\*3. Market Structure Entities\*\*

\`\`\`typescript  
// src/entities/market/Market.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { Geolocation } from '../core/Geolocation.entity';  
import { Category } from '../core/Category.entity';  
import { MarketFloor } from './MarketFloor.entity';  
import { MarketEmployee } from './MarketEmployee.entity';

@Entity('markets')  
export class Market {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @ManyToOne(() \=\> Geolocation)  
  geolocation: Geolocation;

  @Column()  
  geolocationId: string;

  @Column({ type: 'varchar', length: 150 })  
  name: string;

  @Column({ type: 'varchar', length: 15, unique: true })  
  code: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  marketType: Category;

  @Column({ nullable: true })  
  marketTypeId: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  marketSize: Category;

  @Column({ nullable: true })  
  marketSizeId: string;

  @Column({ type: 'text' })  
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })  
  totalArea: number;

  @Column({ type: 'jsonb' })  
  operationalHours: any;

  @Column({ type: 'int' })  
  capacity: number;

  @Column({ type: 'int', default: 0 })  
  currentOccupancy: number;

  @Column({ type: 'varchar', length: 20, default: 'active' })  
  status: string;

  @Column({ type: 'varchar', length: 100, nullable: true })  
  managerName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })  
  managerContact: string;

  @Column({ type: 'jsonb', nullable: true })  
  facilities: any;

  @OneToMany(() \=\> MarketFloor, floor \=\> floor.market)  
  floors: MarketFloor\[\];

  @OneToMany(() \=\> MarketEmployee, employee \=\> employee.market)  
  employees: MarketEmployee\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\`\`\`typescript  
// src/entities/market/MarketEmployee.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { User } from '../core/User.entity';  
import { Market } from './Market.entity';  
import { Category } from '../core/Category.entity';

@Entity('market\_employees')  
export class MarketEmployee {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @ManyToOne(() \=\> User)  
  user: User;

  @Column()  
  userId: string;

  @ManyToOne(() \=\> Market)  
  market: Market;

  @Column()  
  marketId: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  employeeType: Category;

  @Column({ nullable: true })  
  employeeTypeId: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  department: Category;

  @Column({ nullable: true })  
  departmentId: string;

  @Column({ type: 'varchar', length: 100 })  
  position: string;

  @Column({ type: 'date' })  
  startDate: Date;

  @Column({ type: 'date', nullable: true })  
  endDate: Date;

  @Column({ type: 'boolean', default: true })  
  isActive: boolean;

  @Column({ type: 'jsonb', nullable: true })  
  employmentDetails: any;

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\#\# \*\*4. Business Stakeholder Entities\*\*

\`\`\`typescript  
// src/entities/stakeholders/Vendor.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { User } from '../core/User.entity';  
import { Category } from '../core/Category.entity';  
import { Stall } from '../market/Stall.entity';  
import { KYCDocument } from '../compliance/KYCDocument.entity';

@Entity('vendors')  
export class Vendor {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @OneToOne(() \=\> User, user \=\> user.vendor)  
  @JoinColumn({ name: 'user\_id' })  
  user: User;

  @Column()  
  userId: string;

  @Column({ type: 'varchar', length: 200 })  
  businessName: string;

  @ManyToOne(() \=\> Category, { nullable: true })  
  businessType: Category;

  @Column({ nullable: true })  
  businessTypeId: string;

  @Column({ type: 'varchar', length: 50, unique: true, nullable: true })  
  businessRegNumber: string;

  @Column({ type: 'varchar', length: 50, unique: true, nullable: true })  
  taxIdentificationNumber: string;

  @Column({ type: 'text', nullable: true })  
  businessAddress: string;

  @Column({ type: 'varchar', length: 100, nullable: true })  
  contactPerson: string;

  @Column({ type: 'varchar', length: 20, nullable: true })  
  contactPhone: string;

  @Column({ type: 'varchar', length: 100, nullable: true })  
  contactEmail: string;

  @Column({ type: 'varchar', length: 50, nullable: true })  
  businessLicenseNumber: string;

  @Column({ type: 'date', nullable: true })  
  licenseExpiry: Date;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0.0 })  
  rating: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })  
  totalSales: number;

  @Column({ type: 'varchar', length: 20, default: 'pending' })  
  status: string;

  @Column({ type: 'date', default: () \=\> 'CURRENT\_DATE' })  
  registrationDate: Date;

  @OneToMany(() \=\> Stall, stall \=\> stall.vendor)  
  stalls: Stall\[\];

  @OneToMany(() \=\> KYCDocument, doc \=\> doc.vendor)  
  kycDocuments: KYCDocument\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\#\# \*\*5. Product & Inventory Entities\*\*

\`\`\`typescript  
// src/entities/inventory/Product.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { Category } from '../core/Category.entity';  
import { ProductBatch } from './ProductBatch.entity';

@Entity('products')  
export class Product {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 200 })  
  name: string;

  @Column({ type: 'varchar', length: 30, unique: true })  
  code: string;

  @ManyToOne(() \=\> Category)  
  category: Category;

  @Column()  
  categoryId: string;

  @Column({ type: 'text', nullable: true })  
  description: string;

  @Column({ type: 'varchar', length: 20 })  
  unitOfMeasure: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })  
  defaultUnitPrice: number;

  @ManyToOne(() \=\> Category, { nullable: true })  
  taxCategory: Category;

  @Column({ nullable: true })  
  taxCategoryId: string;

  @Column({ type: 'boolean', default: false })  
  requiresLicense: boolean;

  @Column({ type: 'int', nullable: true })  
  shelfLifeDays: number;

  @Column({ type: 'jsonb', nullable: true })  
  storageConditions: any;

  @Column({ type: 'varchar', length: 100, nullable: true })  
  barcodeData: string;

  @Column({ type: 'varchar', length: 100, nullable: true })  
  qrCodeData: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })  
  status: string;

  @OneToMany(() \=\> ProductBatch, batch \=\> batch.product)  
  batches: ProductBatch\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\#\# \*\*6. Financial Entities\*\*

\`\`\`typescript  
// src/entities/financial/TaxAssessment.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { TaxType } from './TaxType.entity';  
import { Category } from '../core/Category.entity';  
import { PaymentItem } from './PaymentItem.entity';

@Entity('tax\_assessments')  
export class TaxAssessment {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @ManyToOne(() \=\> TaxType)  
  taxType: TaxType;

  @Column()  
  taxTypeId: string;

  @Column({ type: 'varchar', length: 50 })  
  referenceType: string; // 'sale', 'gate\_intake', 'rent'

  @Column({ type: 'uuid' })  
  referenceId: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })  
  taxableAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })  
  taxAmount: number;

  @Column({ type: 'date' })  
  assessmentDate: Date;

  @Column({ type: 'date' })  
  dueDate: Date;

  @ManyToOne(() \=\> Category, { nullable: true })  
  status: Category;

  @Column({ nullable: true })  
  statusId: string;

  @OneToMany(() \=\> PaymentItem, item \=\> item.taxAssessment)  
  paymentItems: PaymentItem\[\];

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\#\# \*\*7. Compliance & Audit Entities\*\*

\`\`\`typescript  
// src/entities/compliance/KYCDocument.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { User } from '../core/User.entity';  
import { Vendor } from '../stakeholders/Vendor.entity';  
import { Category } from '../core/Category.entity';  
import { DigitalAsset } from '../core/DigitalAsset.entity';

@Entity('kyc\_documents')  
export class KYCDocument {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @ManyToOne(() \=\> User, { nullable: true })  
  user: User;

  @Column({ nullable: true })  
  userId: string;

  @ManyToOne(() \=\> Vendor, { nullable: true })  
  vendor: Vendor;

  @Column({ nullable: true })  
  vendorId: string;

  @ManyToOne(() \=\> Category)  
  documentType: Category;

  @Column()  
  documentTypeId: string;

  @Column({ type: 'varchar', length: 50 })  
  documentNumber: string;

  @ManyToOne(() \=\> DigitalAsset)  
  documentFile: DigitalAsset;

  @Column()  
  documentFileId: string;

  @ManyToOne(() \=\> Category)  
  verificationStatus: Category;

  @Column()  
  verificationStatusId: string;

  @ManyToOne(() \=\> User, { nullable: true })  
  verifiedBy: User;

  @Column({ nullable: true })  
  verifiedById: string;

  @Column({ type: 'timestamptz', nullable: true })  
  verifiedAt: Date;

  @Column({ type: 'date', nullable: true })  
  expiryDate: Date;

  @Column({ type: 'text', nullable: true })  
  notes: string;

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\#\# \*\*8. Token & Digital Systems\*\*

\`\`\`typescript  
// src/entities/digital/Token.entity.ts  
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';  
import { Category } from '../core/Category.entity';  
import { User } from '../core/User.entity';  
import { DigitalAsset } from './DigitalAsset.entity';

@Entity('tokens')  
export class Token {  
  @PrimaryGeneratedColumn('uuid')  
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })  
  tokenCode: string;

  @ManyToOne(() \=\> Category)  
  tokenType: Category;

  @Column()  
  tokenTypeId: string;

  @Column({ type: 'text', nullable: true })  
  data: string;

  @ManyToOne(() \=\> DigitalAsset, { nullable: true })  
  qrCode: DigitalAsset;

  @Column({ nullable: true })  
  qrCodeId: string;

  @Column({ type: 'timestamptz' })  
  expiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true })  
  usedAt: Date;

  @ManyToOne(() \=\> User, { nullable: true })  
  usedBy: User;

  @Column({ nullable: true })  
  usedById: string;

  @ManyToOne(() \=\> Category)  
  status: Category;

  @Column()  
  statusId: string;

  @Column({ type: 'jsonb', nullable: true })  
  metadata: any;

  @CreateDateColumn({ type: 'timestamptz' })  
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })  
  updatedAt: Date;  
}  
\`\`\`

\#\# 📊 \*\*Complete Mermaid ERD\*\*

\`\`\`mermaid  
erDiagram  
    %% \===== CORE FOUNDATION ENTITIES \=====  
    GEOLOCATIONS {  
        uuid id PK  
        string name  
        string code UK  
        string type  
        string country  
        string timezone  
        geometry coordinates  
        int population  
        jsonb metadata  
        uuid parent\_id FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    USERS {  
        uuid id PK  
        string username UK  
        string email UK  
        string password\_hash  
        string user\_type  
        enum status  
        boolean is\_active  
        string mfa\_secret  
        boolean mfa\_enabled  
        timestamp last\_login  
        boolean must\_change\_password  
        string profile\_image\_url  
        uuid assigned\_location\_id FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    CATEGORIES {  
        uuid id PK  
        string name  
        string type  
        string code UK  
        text description  
        jsonb metadata  
        boolean is\_active  
        uuid parent\_id FK  
        timestamp created\_at  
    }

    USER\_PROFILES {  
        uuid id PK  
        uuid user\_id FK UK  
        string first\_name  
        string last\_name  
        string phone\_number  
        date date\_of\_birth  
        string identification\_type  
        string identification\_number UK  
        string emergency\_contact  
        string emergency\_phone  
        timestamp created\_at  
        timestamp updated\_at  
    }

    %% \===== AUTHORIZATION & ACCESS CONTROL \=====  
    ROLES {  
        uuid id PK  
        string name UK  
        text description  
        uuid category\_id FK  
        boolean is\_system\_role  
        boolean is\_active  
        timestamp created\_at  
    }

    PERMISSIONS {  
        uuid id PK  
        string name UK  
        string code UK  
        text description  
        uuid category\_id FK  
        string module  
        string action  
        jsonb constraints  
        timestamp created\_at  
    }

    USER\_ROLES {  
        uuid user\_id PK,FK  
        uuid role\_id PK,FK  
        timestamp assigned\_at  
        uuid assigned\_by FK  
    }

    ROLE\_PERMISSIONS {  
        uuid role\_id PK,FK  
        uuid permission\_id PK,FK  
        timestamp assigned\_at  
        uuid assigned\_by FK  
    }

    %% \===== MARKET STRUCTURE \=====  
    MARKETS {  
        uuid id PK  
        uuid geolocation\_id FK  
        string name  
        string code UK  
        uuid market\_type\_id FK  
        uuid market\_size\_id FK  
        text address  
        decimal total\_area  
        jsonb operational\_hours  
        int capacity  
        int current\_occupancy  
        string status  
        string manager\_name  
        string manager\_contact  
        jsonb facilities  
        timestamp created\_at  
        timestamp updated\_at  
    }

    MARKET\_FLOORS {  
        uuid id PK  
        uuid market\_id FK  
        int floor\_number  
        string floor\_name  
        int capacity  
        jsonb layout  
        timestamp created\_at  
        timestamp updated\_at  
    }

    SHOPS {  
        uuid id PK  
        uuid floor\_id FK  
        string shop\_number  
        string shop\_name  
        uuid shop\_type\_id FK  
        decimal total\_area  
        string license\_number UK  
        date license\_expiry  
        string status  
        time opening\_time  
        time closing\_time  
        string contact\_phone  
        string contact\_email  
        timestamp created\_at  
        timestamp updated\_at  
    }

    STALLS {  
        uuid id PK  
        uuid shop\_id FK  
        string stall\_number  
        uuid vendor\_id FK  
        uuid stall\_type\_id FK  
        decimal area  
        decimal rental\_fee  
        string fee\_frequency  
        string status  
        text location\_description  
        jsonb amenities  
        timestamp created\_at  
        timestamp updated\_at  
    }

    MARKET\_EMPLOYEES {  
        uuid id PK  
        uuid user\_id FK  
        uuid market\_id FK  
        uuid employee\_type\_id FK  
        uuid department\_id FK  
        string position  
        date start\_date  
        date end\_date  
        boolean is\_active  
        jsonb employment\_details  
        timestamp created\_at  
        timestamp updated\_at  
    }

    %% \===== BUSINESS STAKEHOLDERS \=====  
    VENDORS {  
        uuid id PK  
        uuid user\_id FK UK  
        string business\_name  
        uuid business\_type\_id FK  
        string business\_reg\_number UK  
        string tax\_identification\_number UK  
        text business\_address  
        string contact\_person  
        string contact\_phone  
        string contact\_email  
        string business\_license\_number  
        date license\_expiry  
        decimal rating  
        decimal total\_sales  
        string status  
        date registration\_date  
        timestamp created\_at  
        timestamp updated\_at  
    }

    SHOP\_OWNERS {  
        uuid id PK  
        uuid user\_id FK UK  
        string owner\_name  
        string identification\_type  
        string identification\_number UK  
        date date\_of\_birth  
        text address  
        string emergency\_contact  
        string emergency\_phone  
        string bank\_account\_number  
        string bank\_name  
        timestamp created\_at  
        timestamp updated\_at  
    }

    SUPPLIERS {  
        uuid id PK  
        uuid user\_id FK UK  
        string company\_name  
        uuid supplier\_type\_id FK  
        string business\_reg\_number UK  
        string tax\_identification\_number UK  
        decimal supply\_capacity  
        int delivery\_radius  
        decimal min\_order\_value  
        string payment\_terms  
        jsonb quality\_certifications  
        string compliance\_status  
        decimal inspection\_score  
        int lead\_time\_days  
        text return\_policy  
        string status  
        date registration\_date  
        timestamp created\_at  
        timestamp updated\_at  
    }

    CUSTOMERS {  
        uuid id PK  
        string customer\_name  
        string phone UK  
        string email  
        uuid customer\_type\_id FK  
        int loyalty\_points  
        timestamp created\_at  
        timestamp updated\_at  
    }

    %% \===== PRODUCT & INVENTORY \=====  
    PRODUCTS {  
        uuid id PK  
        string name  
        string code UK  
        uuid category\_id FK  
        text description  
        string unit\_of\_measure  
        decimal default\_unit\_price  
        uuid tax\_category\_id FK  
        boolean requires\_license  
        int shelf\_life\_days  
        jsonb storage\_conditions  
        string barcode\_data  
        string qr\_code\_data  
        string status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    PRODUCT\_BATCHES {  
        uuid id PK  
        uuid product\_id FK  
        string batch\_number  
        date manufacture\_date  
        date expiry\_date  
        string quality\_grade  
        string status  
        timestamp created\_at  
    }

    INVENTORY\_RECORDS {  
        uuid id PK  
        uuid product\_id FK  
        uuid batch\_id FK  
        uuid stall\_id FK  
        decimal current\_stock  
        decimal unit\_price  
        decimal min\_stock\_level  
        decimal max\_stock\_level  
        timestamp last\_restocked  
        decimal stock\_value  
        string status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    STOCK\_MOVEMENTS {  
        uuid id PK  
        uuid inventory\_id FK  
        string movement\_type  
        decimal quantity  
        decimal unit\_price  
        decimal total\_value  
        string reference\_type  
        uuid reference\_id  
        timestamp movement\_date  
        text notes  
        uuid created\_by FK  
        timestamp created\_at  
    }

    %% \===== GATE & LOGISTICS \=====  
    GATE\_INTAKES {  
        uuid id PK  
        uuid market\_id FK  
        uuid vendor\_id FK  
        timestamp intake\_date  
        string intake\_type  
        string vehicle\_number  
        string driver\_name  
        decimal total\_quantity  
        decimal total\_value  
        string status  
        uuid approved\_by FK  
        timestamp approval\_date  
        text rejection\_reason  
        uuid created\_by FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    GATE\_INTAKE\_ITEMS {  
        uuid id PK  
        uuid gate\_intake\_id FK  
        uuid product\_id FK  
        string batch\_number  
        decimal quantity  
        decimal unit\_price  
        decimal total\_price  
        string quality\_grade  
        date expiry\_date  
        decimal weight  
        text inspection\_notes  
        string inspection\_status  
        timestamp created\_at  
    }

    GATE\_VEHICLES {  
        uuid id PK  
        string registration\_number UK  
        uuid vehicle\_type\_id FK  
        string owner\_name  
        string driver\_license  
        string status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    GATE\_TOKENS {  
        uuid id PK  
        uuid gate\_intake\_id FK  
        string token\_code UK  
        uuid token\_type\_id FK  
        text data  
        uuid qr\_code\_id FK  
        timestamp expires\_at  
        timestamp used\_at  
        uuid used\_by FK  
        uuid status\_id FK  
        jsonb metadata  
        timestamp created\_at  
        timestamp updated\_at  
    }

    %% \===== SALES & COMMERCE \=====  
    SALES {  
        uuid id PK  
        uuid stall\_id FK  
        uuid customer\_id FK  
        timestamp sale\_date  
        decimal total\_amount  
        decimal discount\_amount  
        decimal tax\_amount  
        decimal net\_amount  
        string payment\_status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    SALE\_ITEMS {  
        uuid id PK  
        uuid sale\_id FK  
        uuid product\_id FK  
        decimal quantity  
        decimal unit\_price  
        decimal discount\_rate  
        decimal tax\_rate  
        decimal total\_price  
        timestamp created\_at  
    }

    INVOICES {  
        uuid id PK  
        uuid sale\_id FK  
        string invoice\_number UK  
        date invoice\_date  
        date due\_date  
        decimal total\_amount  
        string status  
        timestamp created\_at  
    }

    %% \===== RENT MANAGEMENT \=====  
    RENT\_CONTRACTS {  
        uuid id PK  
        uuid shop\_id FK  
        uuid vendor\_id FK  
        string contract\_number UK  
        date start\_date  
        date end\_date  
        decimal monthly\_rent  
        decimal security\_deposit  
        string payment\_terms  
        text terms\_and\_conditions  
        jsonb special\_conditions  
        jsonb compliance\_requirements  
        string status  
        jsonb approval\_workflow  
        timestamp created\_at  
        timestamp updated\_at  
    }

    RENT\_INVOICES {  
        uuid id PK  
        uuid contract\_id FK  
        string invoice\_number UK  
        date invoice\_date  
        date due\_date  
        decimal base\_rent  
        decimal additional\_charges  
        decimal tax\_amount  
        decimal total\_amount  
        string status  
        decimal paid\_amount  
        timestamp paid\_date  
        timestamp created\_at  
        timestamp updated\_at  
    }

    RENT\_PAYMENTS {  
        uuid id PK  
        uuid invoice\_id FK  
        date payment\_date  
        decimal amount  
        string payment\_method  
        string transaction\_reference  
        string status  
        timestamp created\_at  
    }

    %% \===== FINANCIAL SYSTEM \=====  
    TAX\_TYPES {  
        uuid id PK  
        string name  
        string code UK  
        decimal rate  
        text description  
        boolean is\_percentage  
        jsonb applicable\_entities  
        date effective\_from  
        date effective\_until  
        string status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    TAX\_ASSESSMENTS {  
        uuid id PK  
        uuid tax\_type\_id FK  
        string reference\_type  
        uuid reference\_id  
        decimal taxable\_amount  
        decimal tax\_amount  
        date assessment\_date  
        date due\_date  
        uuid status\_id FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    PAYMENTS {  
        uuid id PK  
        string payer\_type  
        uuid payer\_id  
        string payment\_type  
        string reference\_entity  
        uuid reference\_id  
        decimal amount  
        decimal tax\_amount  
        decimal total\_amount  
        date payment\_date  
        date due\_date  
        date period\_start  
        date period\_end  
        string payment\_method  
        string transaction\_reference  
        string status  
        timestamp paid\_at  
        uuid created\_by FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    PAYMENT\_ITEMS {  
        uuid id PK  
        uuid payment\_id FK  
        uuid tax\_assessment\_id FK  
        string item\_description  
        int quantity  
        decimal unit\_price  
        decimal amount  
        decimal tax\_rate  
        decimal tax\_amount  
        decimal total\_amount  
        timestamp created\_at  
    }

    %% \===== COMPLIANCE & DOCUMENTATION \=====  
    KYC\_DOCUMENTS {  
        uuid id PK  
        uuid user\_id FK  
        uuid vendor\_id FK  
        uuid document\_type\_id FK  
        string document\_number  
        uuid document\_file\_id FK  
        uuid verification\_status\_id FK  
        uuid verified\_by FK  
        timestamp verified\_at  
        date expiry\_date  
        text notes  
        timestamp created\_at  
        timestamp updated\_at  
    }

    AUDIT\_LOGS {  
        uuid id PK  
        uuid user\_id FK  
        string user\_role  
        string action  
        string entity\_type  
        uuid entity\_id  
        jsonb old\_values  
        jsonb new\_values  
        jsonb changes  
        inet ip\_address  
        text user\_agent  
        uuid request\_id  
        string severity  
        text description  
        timestamp created\_at  
    }

    HEALTH\_INSPECTIONS {  
        uuid id PK  
        uuid market\_id FK  
        uuid inspector\_id FK  
        timestamp inspection\_date  
        string inspection\_type  
        decimal score  
        jsonb violations  
        jsonb corrective\_actions  
        string status  
        timestamp created\_at  
        timestamp updated\_at  
    }

    INCIDENTS {  
        uuid id PK  
        uuid market\_id FK  
        string incident\_type  
        string severity  
        text description  
        uuid reported\_by FK  
        timestamp reported\_at  
        string status  
        timestamp resolved\_at  
        timestamp created\_at  
        timestamp updated\_at  
    }

    %% \===== NOTIFICATION & DIGITAL ASSETS \=====  
    NOTIFICATIONS {  
        uuid id PK  
        uuid user\_id FK  
        string notification\_type  
        string title  
        text message  
        string priority  
        string status  
        timestamp sent\_at  
        timestamp read\_at  
        timestamp created\_at  
    }

    NOTIFICATION\_TEMPLATES {  
        uuid id PK  
        string template\_type  
        string title\_template  
        text message\_template  
        string channels  
        boolean is\_active  
        timestamp created\_at  
        timestamp updated\_at  
    }

    DIGITAL\_ASSETS {  
        uuid id PK  
        string asset\_type  
        string file\_name  
        string file\_path  
        string mime\_type  
        int file\_size  
        uuid uploaded\_by FK  
        timestamp created\_at  
    }

    TOKENS {  
        uuid id PK  
        string token\_code UK  
        uuid token\_type\_id FK  
        text data  
        uuid qr\_code\_id FK  
        timestamp expires\_at  
        timestamp used\_at  
        uuid used\_by FK  
        uuid status\_id FK  
        jsonb metadata  
        timestamp created\_at  
        timestamp updated\_at  
    }

    FORMS {  
        uuid id PK  
        string form\_type  
        jsonb form\_data  
        string status  
        uuid created\_by FK  
        timestamp created\_at  
        timestamp updated\_at  
    }

    MAILS {  
        uuid id PK  
        string to\_email  
        string subject  
        text body  
        string status  
        timestamp sent\_at  
        timestamp created\_at  
    }

    %% \===== RELATIONSHIP MAPPINGS \=====

    %% Core Hierarchy  
    GEOLOCATIONS ||--o{ GEOLOCATIONS : "parent\_child"  
    USERS ||--|| USER\_PROFILES : "has\_profile"  
    CATEGORIES ||--o{ CATEGORIES : "parent\_child"

    %% Authorization  
    USERS ||--o{ USER\_ROLES : "has\_roles"  
    ROLES ||--o{ USER\_ROLES : "assigned\_to"  
    ROLES ||--o{ ROLE\_PERMISSIONS : "has\_permissions"  
    PERMISSIONS ||--o{ ROLE\_PERMISSIONS : "granted\_to"  
    CATEGORIES ||--o{ ROLES : "categorizes"  
    CATEGORIES ||--o{ PERMISSIONS : "categorizes"

    %% Market Structure  
    GEOLOCATIONS ||--|| MARKETS : "located\_at"  
    MARKETS ||--o{ MARKET\_FLOORS : "has\_floors"  
    MARKET\_FLOORS ||--o{ SHOPS : "contains\_shops"  
    SHOPS ||--o{ STALLS : "has\_stalls"  
    USERS ||--o{ MARKET\_EMPLOYEES : "employed\_as"  
    MARKETS ||--o{ MARKET\_EMPLOYEES : "employs"  
    CATEGORIES ||--o{ MARKETS : "classifies\_type"  
    CATEGORIES ||--o{ MARKETS : "classifies\_size"  
    CATEGORIES ||--o{ MARKET\_EMPLOYEES : "classifies\_type"  
    CATEGORIES ||--o{ MARKET\_EMPLOYEES : "classifies\_department"

    %% Business Stakeholders  
    USERS ||--|| VENDORS : "represents"  
    USERS ||--|| SHOP\_OWNERS : "represents"  
    USERS ||--|| SUPPLIERS : "represents"  
    VENDORS ||--o{ STALLS : "operates"  
    SHOP\_OWNERS ||--o{ SHOPS : "owns"  
    CATEGORIES ||--o{ VENDORS : "classifies\_business"  
    CATEGORIES ||--o{ SUPPLIERS : "classifies\_type"  
    CATEGORIES ||--o{ CUSTOMERS : "classifies\_type"

    %% Product & Inventory  
    CATEGORIES ||--o{ PRODUCTS : "classifies"  
    PRODUCTS ||--o{ PRODUCT\_BATCHES : "has\_batches"  
    STALLS ||--o{ INVENTORY\_RECORDS : "maintains"  
    PRODUCTS ||--o{ INVENTORY\_RECORDS : "stocked\_as"  
    PRODUCT\_BATCHES ||--o{ INVENTORY\_RECORDS : "tracked\_by"  
    INVENTORY\_RECORDS ||--o{ STOCK\_MOVEMENTS : "records"  
    USERS ||--o{ STOCK\_MOVEMENTS : "created\_by"  
    CATEGORIES ||--o{ PRODUCTS : "tax\_category"

    %% Gate & Logistics  
    MARKETS ||--o{ GATE\_INTAKES : "receives"  
    VENDORS ||--o{ GATE\_INTAKES : "supplies"  
    USERS ||--o{ GATE\_INTAKES : "created\_by"  
    USERS ||--o{ GATE\_INTAKES : "approved\_by"  
    GATE\_INTAKES ||--o{ GATE\_INTAKE\_ITEMS : "contains"  
    PRODUCTS ||--o{ GATE\_INTAKE\_ITEMS : "listed\_in"  
    GATE\_INTAKES ||--|| GATE\_TOKENS : "generates"  
    CATEGORIES ||--o{ GATE\_VEHICLES : "classifies\_type"  
    CATEGORIES ||--o{ GATE\_TOKENS : "classifies\_type"  
    CATEGORIES ||--o{ GATE\_TOKENS : "classifies\_status"

    %% Sales & Commerce  
    STALLS ||--o{ SALES : "makes"  
    CUSTOMERS ||--o{ SALES : "purchases"  
    SALES ||--o{ SALE\_ITEMS : "contains"  
    PRODUCTS ||--o{ SALE\_ITEMS : "sold\_as"  
    SALES ||--|| INVOICES : "generates"

    %% Rent Management  
    SHOPS ||--o{ RENT\_CONTRACTS : "leased\_through"  
    VENDORS ||--o{ RENT\_CONTRACTS : "rents"  
    RENT\_CONTRACTS ||--o{ RENT\_INVOICES : "generates"  
    RENT\_INVOICES ||--o{ RENT\_PAYMENTS : "settled\_by"

    %% Financial System  
    TAX\_TYPES ||--o{ TAX\_ASSESSMENTS : "applies"  
    TAX\_ASSESSMENTS ||--o{ PAYMENT\_ITEMS : "settled\_by"  
    PAYMENTS ||--o{ PAYMENT\_ITEMS : "consists\_of"  
    USERS ||--o{ PAYMENTS : "created\_by"  
    CATEGORIES ||--o{ TAX\_ASSESSMENTS : "classifies\_status"

    %% Compliance & Documentation  
    USERS ||--o{ KYC\_DOCUMENTS : "submits"  
    VENDORS ||--o{ KYC\_DOCUMENTS : "submits"  
    CATEGORIES ||--o{ KYC\_DOCUMENTS : "classifies\_type"  
    CATEGORIES ||--o{ KYC\_DOCUMENTS : "classifies\_status"  
    DIGITAL\_ASSETS ||--|| KYC\_DOCUMENTS : "stores\_file"  
    USERS ||--o{ AUDIT\_LOGS : "creates"  
    MARKETS ||--o{ HEALTH\_INSPECTIONS : "undergoes"  
    USERS ||--o{ HEALTH\_INSPECTIONS : "conducts"  
    MARKETS ||--o{ INCIDENTS : "reports"  
    USERS ||--o{ INCIDENTS : "reported\_by"

    %% Notification & Digital Systems  
    USERS ||--o{ NOTIFICATIONS : "receives"  
    USERS ||--o{ DIGITAL\_ASSETS : "uploads"  
    DIGITAL\_ASSETS ||--|| TOKENS : "stores\_qr"  
    CATEGORIES ||--o{ TOKENS : "classifies\_type"  
    CATEGORIES ||--o{ TOKENS : "classifies\_status"  
    USERS ||--o{ FORMS : "creates"  
    USERS ||--o{ TOKENS : "uses"  
\`\`\`

This comprehensive schema provides:  
\- \*\*Hierarchical structure\*\* for locations and categories  
\- \*\*Polymorphic category system\*\* for flexible classification  
\- \*\*Role-based access control\*\* with permission inheritance  
\- \*\*Complete market ecosystem\*\* from geographical hierarchy to individual stalls  
\- \*\*Financial management\*\* with tax assessment and payment tracking  
\- \*\*Compliance system\*\* with KYC and audit trails  
\- \*\*Digital asset management\*\* for documents and QR codes  
\- \*\*Extensible notification system\*\*  
\- \*\*Comprehensive audit logging\*\*
