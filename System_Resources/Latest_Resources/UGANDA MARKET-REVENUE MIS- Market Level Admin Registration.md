### **Updated Database Schema**

#### **Permission Table**

Permissions  
├── id (UUID, PK)  
├── module\_name (String)  
├── operation\_name (String)  *// CREATE, READ, UPDATE, DELETE*  
├── description (Text)  
└── created\_at (Timestamp)

#### **Role Table**

Roles  
├── id (UUID, PK)  
├── name (String)           *// SuperAdmin, Admin, Stakeholder, etc.*  
├── description (Text)  
└── created\_at (Timestamp)

#### **Role-Permission Junction Table**

Role\_Permissions  
├── role\_id (UUID, FK)  
├── permission\_id (UUID, FK)  
├── status (Boolean)        *// Active/Inactive*  
└── assigned\_at (Timestamp)

#### **Invitation/Link Management Table**

Invitation\_Links  
├── id (UUID, PK)  
├── email (String)  
├── token (String)          *// Unique link token*  
├── permission\_array (JSON) *// \[PID\_OP1, PID\_OP7, ...\]*  
├── role\_id (UUID, FK)  
├── expires\_at (Timestamp)  
├── max\_uses (Integer)      *// Usually 1*  
├── used\_count (Integer)  
├── status (Enum)           *// Active, Used, Expired, Revoked*  
├── created\_by (UUID, FK)   *// Admin who created it*  
├── created\_at (Timestamp)  
└── regenerated\_from (UUID) *// If regenerated from previous link*

#### **User Table (Enhanced)**

Users  
├── id (UUID, PK)  
├── email (String)  
├── password\_hash (String)  
├── role\_id (UUID, FK)  
├── invited\_by (UUID, FK)  
├── invitation\_link\_id (UUID, FK)  
├── is\_active (Boolean)  
├── last\_login (Timestamp)  
└── created\_at (Timestamp)

### **Business Logic Layer**

#### **Invitation Service**

Invitation Service  
├── generateInvitationLink()  
├── validateInvitationLink()  
├── regenerateInvitationLink()  
├── revokeInvitationLink()  
└── trackLinkUsage()

#### **Auth & Validation Service**

Auth Service  
├── validatePermissions()  
├── checkLinkConstraints()  
├── timeValidation()  
├── usageValidation()  
└── statusValidation()

### **Key Integration Flows**

#### **Admin Invitation Flow:**

Admin → User Management → Invitation Service →   
Link Generation → Email Service → User →   
Validation → Password Setup → User Activation

#### **Permission Validation Flow:**

Request → API Gateway → Auth Service →   
Permission Check → Role Validation →   
Service Access → Response

## **Updated Constraints & Features**

#### **Link Constraints:**

* Time Limit: 15-350 minutes (configurable)  
* Usage Limit: Single-use primarily  
* Status Tracking: Active/Used/Expired/Revoked  
* Regeneration: With new token, invalidating old one  
* Permission Binding: Specific permissions per invitation

#### **Security Features:**

* JWT Token-based authentication  
* Role-based access control (RBAC)  
* Invitation link encryption  
* Rate limiting on API endpoints  
* Audit logging for all admin actions

# **User Registration & Dashboard Access Workflow**

## **👤 MARKET MASTER ROLE DEFINITION**

* Role Level: Level 4 (Individual Market Operations)  
* Scope: Assigned market(s) only  
* Primary Responsibilities:  
  * Individual market management and operations  
  * Shop allocation and rental management  
  * Vendor and staff supervision  
  * Revenue collection oversight  
  * Market facility management

## **🔐 MARKET MASTER USER REGISTRATION PROCESS**

### **Registration Initiation**

Triggered By: Super Admin or National Admin  
Prerequisites:   
  \- Admin has appropriate hierarchical permissions  
  \- Target market exists in system  
  \- Email domain validation passed

### **Registration Components & Flow**

##### **Step 1: Access User Management**

* Super Admin navigates to /admin/users  
* Clicks "Add New User" button  
* System validates admin permissions (Level 1-2 required)

##### **Step 2: Fill User Details**

*// Required Fields in UserForm*  
const userData \= {  
  email: "market.master@kampala-market.com",  
  firstName: "John",  
  lastName: "Musa",  
  phone: "+256712345678",  
  roleId: "market\_master\_role\_id",  
  marketId: "kampala\_central\_market\_id",  
  sendWelcomeEmail: true,  
  generateTemporaryPassword: true  
}

##### **Step 3: Role & Market Assignment**

Role Assignment:  
  \- Role: "Market Master"  
  \- Level: 4  
  \- Permissions: Auto\-assigned based on role template  
  \- Market Scope: Single market (Kampala Central Market)

Market Assignment:  
  \- Primary Market: Kampala Central Market  
  \- Jurisdiction: Market\-specific operations only  
  \- Access Scope: Cannot access other markets

##### **Step 4: System Processing**

*// Backend Processing Sequence*  
1\. UserService.createUser()  
   \- Validates email uniqueness  
   \- Hashes temporary password  
   \- Creates user record  
2\. RoleService.assignRole()  
   \- Assigns Market Master role  
   \- Sets hierarchical level (4)  
   \- Applies default permissions  
3\. MarketService.assignMarketAdmin()  
   \- Links user to specific market  
   \- Sets market jurisdiction  
   \- Configures market\-specific access  
4\. NotificationService.sendWelcomeEmail()  
   \- Sends welcome email with temporary credentials  
   \- Includes TOTP setup instructions  
   \- Provides system access URL

##### **Step 5: User Activation**

Activation Email Contents:  
  Subject: Welcome to Uganda Market Master MMIS  
  Body:  
    \- Temporary password  
    \- Login URL: https://mmis.ug/login  
    \- TOTP setup instructions  
    \- Support contact information  
  Security:  
    \- Temporary password expires in 24 hours  
    \- Requires password change on first login  
    \- TOTP setup mandatory for activation