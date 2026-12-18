import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send } from 'lucide-react';
import { contactAPI } from '../services/api';
import { hotelInfo } from '../data/hotelInfo';
import ContactInfo from './ContactInfo';
import LoadingSpinner from './LoadingSpinner';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

const ContactForm = () => {
  const [status, setStatus] = useState({ type: '', message: '' });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setStatus({ type: '', message: '' });
    try {
      const res = await contactAPI.submit(data);
      setStatus({ type: 'success', message: res.data.message });
      reset();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  };

  return (
    <div>
      <ContactInfo variant="cta" className="mb-8" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Name *</label>
            <input {...register('name')} className="input-field" placeholder="Your name" />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label-field">Email *</label>
            <input {...register('email')} type="email" className="input-field" placeholder="your@email.com" />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Phone</label>
            <input {...register('phone')} className="input-field" placeholder={hotelInfo.phone} />
          </div>
          <div>
            <label className="label-field">Subject *</label>
            <input {...register('subject')} className="input-field" placeholder="How can we help?" />
            {errors.subject && <p className="text-red-500 text-sm mt-1">{errors.subject.message}</p>}
          </div>
        </div>
        <div>
          <label className="label-field">Message *</label>
          <textarea
            {...register('message')}
            rows={5}
            className="input-field resize-none"
            placeholder="Tell us about your inquiry..."
          />
          {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
        </div>

        {status.message && (
          <p className={`text-sm p-3 rounded-xl ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {status.message}
          </p>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
          {isSubmitting ? <LoadingSpinner size="sm" /> : <><Send className="w-4 h-4" /> Send Message</>}
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
