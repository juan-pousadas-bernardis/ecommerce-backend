import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria']
    },
    role: {
      type: String,
      enum: ['admin', 'client'],
      default: 'client'
    },
    avatar: {
      type: String,
      default: '/assets/images/user2.png'
    },
    birthDate: {
      type: String,
      default: ''
    },
    province: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString()
        ret.image = ret.avatar
        delete ret.password
        delete ret.__v
        return ret
      }
    }
  }
)

const User = mongoose.model('User', userSchema)
export default User
