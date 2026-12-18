import { useEffect, useState } from 'react';
import { Pencil, Wind, Fan } from 'lucide-react';
import { roomsAPI } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { formatCurrency } from '../../utils/helpers';

const AdminRoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    tagline: '',
    price: '',
    compareAtPrice: '',
    capacity: 2,
    bedType: '',
    roomSize: '',
    description: '',
    amenities: '',
    highlights: '',
    images: '',
    roomNumbers: '',
  });

  const fetchRooms = async () => {
    setLoading(true);
    const { data } = await roomsAPI.getAll();
    setRooms(data.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const openEdit = (room) => {
    setEditing(room);
    setForm({
      name: room.name || '',
      tagline: room.tagline || '',
      price: room.price || '',
      compareAtPrice: room.compareAtPrice || '',
      capacity: room.capacity || 2,
      bedType: room.bedType || '',
      roomSize: room.roomSize || '',
      description: room.description || '',
      amenities: (room.amenities || []).join(', '),
      highlights: (room.highlights || []).join(', '),
      images: (room.images || []).join(', '),
      roomNumbers: (room.roomNumbers || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      name: form.name,
      tagline: form.tagline,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice) || 0,
      capacity: Number(form.capacity),
      bedType: form.bedType,
      roomSize: form.roomSize,
      amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
      highlights: form.highlights.split(',').map((h) => h.trim()).filter(Boolean),
      images: form.images.split(',').map((i) => i.trim()).filter(Boolean),
      roomNumbers: form.roomNumbers.split(',').map((n) => n.trim()).filter(Boolean),
    };

    await roomsAPI.update(editing._id, payload);
    setModalOpen(false);
    fetchRooms();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-teal-900">
          AC & Non AC Room Inventory
        </h1>
        <p className="text-sm text-gray-500">
          Manage rates, physical room numbers, and amenities for the hotel&apos;s two official room
          types.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" className="py-20" />
      ) : (
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {rooms.map((room) => (
            <div key={room._id} className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100">
              <img src={room.images?.[0]} alt={room.name} className="w-full h-48 object-cover" />
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display font-bold text-xl text-teal-900 flex items-center gap-2">
                    {room.roomType === 'AC' ? (
                      <Wind className="w-5 h-5 text-teal-700" />
                    ) : (
                      <Fan className="w-5 h-5 text-gold-600" />
                    )}
                    {room.name}
                  </h3>
                  <span className="text-gold-600 font-bold text-lg">
                    {formatCurrency(room.price)}/nt
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  {room.available}/{room.totalRooms} available tonight
                </p>
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1.5">
                    Physical Room Numbers ({room.roomNumbers?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(room.roomNumbers || []).map((num) => (
                      <span
                        key={num}
                        className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 text-xs font-mono font-semibold"
                      >
                        #{num}
                      </span>
                    ))}
                  </div>
                </div>
                <button onClick={() => openEdit(room)} className="btn-secondary text-xs py-2.5 w-full">
                  <Pencil className="w-3.5 h-3.5" /> Edit Rates & Room Units
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Edit ${editing?.name || 'Room'}`}
        size="lg"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Room Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Direct Rate (INR/night)</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Compare-At OTA Rate (INR)</label>
            <input
              type="number"
              value={form.compareAtPrice}
              onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Capacity (Guests)</label>
            <input
              type="number"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Bed Type</label>
            <input
              value={form.bedType}
              onChange={(e) => setForm({ ...form, bedType: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field">Room Size</label>
            <input
              value={form.roomSize}
              onChange={(e) => setForm({ ...form, roomSize: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Physical Room Numbers (comma separated)</label>
            <input
              value={form.roomNumbers}
              onChange={(e) => setForm({ ...form, roomNumbers: e.target.value })}
              className="input-field font-mono text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
              rows={3}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Amenities (comma separated)</label>
            <input
              value={form.amenities}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-field">Images (comma separated paths)</label>
            <input
              value={form.images}
              onChange={(e) => setForm({ ...form, images: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
        <button onClick={handleSave} className="btn-primary w-full mt-6">
          Save Changes
        </button>
      </Modal>
    </div>
  );
};

export default AdminRoomsPage;
