import mongoose from 'mongoose';

// Interface acts as the single source of truth for user shape across the app.
// Keeps service layer, controllers, and DB schema in sync.
interface IUser {
  id?: mongoose.Types.ObjectId; // Optional because Mongo generates this
  name: string;
  email: string;
  password?: string; // Optional for OAuth-based users
  image?: string; // Profile image (social login / avatar)
  phoneNumber?: number;
  role: 'user' | 'vendor' | 'admin'; // Role-based access control

  // Vendor-specific fields (ignored for normal users/admins)
  shopName?: string;
  shopAddress?: string;
  gstNumber?: string;
  isApproved?: boolean; // Quick flag for business logic checks
  verificationStatus: 'pending' | 'approved' | 'rejected'; // Workflow state
  requestedAt: Date; // When vendor approval was requested
  approvedAt: Date; // When admin approved vendor
  rejectedReason?: string; // Stored only if rejected

  vendorProducts?: mongoose.Types.ObjectId[]; // Products owned by vendor
  orders?: mongoose.Types.ObjectId[]; // Orders placed by user/vendor

  // Embedded cart for fast reads (avoids separate cart collection)
  cart?: {
    product: mongoose.Types.ObjectId;
    quantity: number;
  }[];

  createdAt?: Date;
  updatedAt?: Date;
}

// Mongoose schema defines actual persistence rules.
// This is the contract enforced at database level.
const userSchema = new mongoose.Schema<IUser>(
  {
    name: {
      type: String,
      required: true, // User must always have a display name
    },
    email: {
      type: String,
      required: true,
      unique: true, // Prevents duplicate accounts
    },
    password: String, // Hashed password (never store plain text)
    image: String,
    phoneNumber: Number,
    role: {
      type: String,
      enum: ['user', 'vendor', 'admin'], // Guards invalid roles
      default: 'user',
    },

    // Vendor onboarding fields
    shopName: String,
    shopAddress: String,
    gstNumber: String, // Stored as string to preserve leading zeros
    isApproved: {
      type: Boolean,
      default: false, // Explicit approval required by admin
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending', // Initial state for vendor request
    },
    approvedAt: Date,
    requestedAt: Date,
    rejectedReason: String,

    // References allow population without data duplication
    vendorProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],

    // Embedded order snapshot for quick access
    orders: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],

    // Cart for user cart added product 
    cart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
  },
  { timestamps: true } // Automatically manages createdAt & updatedAt
);

// Prevents model re-compilation in hot-reload environments (Next.js, Nodemon)
const User = mongoose.models?.User || mongoose.model<IUser>('User', userSchema);

export default User;
