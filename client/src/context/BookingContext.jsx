import { createContext, useCallback, useContext, useState } from 'react';
import { getMinCheckInDate, getMinCheckOutDate } from '../utils/helpers';

const BookingContext = createContext(null);

const initialCheckIn = getMinCheckInDate();
const defaultSearch = {
  checkIn: initialCheckIn,
  checkOut: getMinCheckOutDate(initialCheckIn),
  guests: 2,
  numberOfRooms: 1,
  roomType: '',
};

export const BookingProvider = ({ children }) => {
  const [searchParams, setSearchParams] = useState(defaultSearch);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [currentBooking, setCurrentBooking] = useState(null);

  const updateSearch = useCallback((params) => {
    setSearchParams((prev) => ({ ...prev, ...params }));
  }, []);

  const resetBooking = useCallback(() => {
    setSelectedRoom(null);
    setCurrentBooking(null);
  }, []);

  return (
    <BookingContext.Provider
      value={{
        searchParams,
        updateSearch,
        selectedRoom,
        setSelectedRoom,
        currentBooking,
        setCurrentBooking,
        resetBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
};
