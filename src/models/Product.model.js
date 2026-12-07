import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre del beat es obligatorio'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: 0
    },
    category: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      trim: true
    },
    image: {
      type: String,
      default: '/assets/images/products/ref_img.jpg'
    },
    stock: {
      type: Number,
      default: 10,
      min: 0
    },
    bpm: {
      type: Number,
      default: null
    },
    audioUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString()
        delete ret.__v
        return ret
      }
    }
  }
)

const Product = mongoose.model('Product', productSchema)
export default Product
