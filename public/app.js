const searchForm = document.querySelector('#searchForm');
const roomsGrid = document.querySelector('#roomsGrid');
const loadingIndicator = document.querySelector('#loadingIndicator');
const emptyState = document.querySelector('#emptyState');
const resultsTitle = document.querySelector('#resultsTitle');
const resultCount = document.querySelector('#resultCount');
const bookingModal = document.querySelector('#bookingModal');
const manageModal = document.querySelector('#manageModal');
const bookingForm = document.querySelector('#bookingForm');
const bookingError = document.querySelector('#bookingError');
const toast = document.querySelector('#toast');

let currentRooms = [];
let selectedRoom = null;

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function setInitialDates() {
  const today = new Date();
  const checkIn = new Date(today);
  checkIn.setDate(today.getDate() + 7);
  const checkOut = new Date(checkIn);
  checkOut.setDate(checkIn.getDate() + 3);
  const min = isoDate(today);
  document.querySelector('#checkIn').min = min;
  document.querySelector('#checkOut').min = min;
  document.querySelector('#checkIn').value = isoDate(checkIn);
  document.querySelector('#checkOut').value = isoDate(checkOut);
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
}

function getSearchValues() {
  return Object.fromEntries(new FormData(searchForm).entries());
}

function numberOfNights(checkIn, checkOut) {
  return Math.round((new Date(`${checkOut}T00:00:00`) - new Date(`${checkIn}T00:00:00`)) / 86400000);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 3400);
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
  if (isLoading) roomsGrid.innerHTML = '';
}

function renderRooms(rooms) {
  currentRooms = rooms;
  emptyState.hidden = rooms.length > 0;
  roomsGrid.innerHTML = rooms.map((room) => `
    <article class="room-card">
      <div class="room-image" style="background-image:url('${room.imageUrl}')">
        <span class="rating">★ ${room.hotel.rating}</span>
      </div>
      <div class="room-info">
        <p class="room-location">${room.hotel.city} · ${room.hotel.distanceKm} km away</p>
        <h3 class="room-name">${room.name}</h3>
        <p class="room-type">${room.type} · ${room.beds}</p>
        <ul class="amenities">${room.amenities.slice(0, 3).map((amenity) => `<li>${amenity}</li>`).join('')}</ul>
        <div class="room-bottom">
          <div class="price">${formatMoney(room.pricePerNight)} <small>/ night</small></div>
          <button class="book-button" data-room-id="${room.id}" type="button">Book room</button>
        </div>
      </div>
    </article>`).join('');
}

async function searchRooms(event) {
  if (event) event.preventDefault();
  const values = getSearchValues();
  if (values.checkIn >= values.checkOut) {
    showToast('Choose a check-out date after check-in.');
    return;
  }
  const params = new URLSearchParams(values);
  setLoading(true);
  emptyState.hidden = true;
  try {
    const response = await fetch(`/api/rooms?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to search rooms.');
    renderRooms(data.rooms);
    const locationText = values.location ? `in ${values.location}` : 'for your dates';
    resultsTitle.textContent = `Available stays ${locationText}`;
    resultCount.textContent = `${data.count} ${data.count === 1 ? 'room' : 'rooms'} found`;
    document.querySelector('#stays').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    roomsGrid.innerHTML = '';
    emptyState.hidden = false;
    emptyState.querySelector('h3').textContent = 'We could not load stays';
    emptyState.querySelector('p').textContent = error.message;
    resultCount.textContent = '';
  } finally {
    setLoading(false);
  }
}

function openBooking(roomId) {
  selectedRoom = currentRooms.find((room) => room.id === Number(roomId));
  if (!selectedRoom) return;
  const { checkIn, checkOut, guests } = getSearchValues();
  const nights = numberOfNights(checkIn, checkOut);
  const total = selectedRoom.pricePerNight * nights;
  document.querySelector('#bookingRoomId').value = selectedRoom.id;
  document.querySelector('#bookingSummary').innerHTML = `<strong>${selectedRoom.name}</strong><span>${selectedRoom.hotel.name}, ${selectedRoom.hotel.city}<br>${formatDate(checkIn)} – ${formatDate(checkOut)} · ${nights} nights<br><b>${formatMoney(total)}</b> total before taxes</span>`;
  const guestSelect = document.querySelector('#bookingGuests');
  guestSelect.innerHTML = Array.from({ length: selectedRoom.maxGuests }, (_, index) => {
    const count = index + 1;
    return `<option value="${count}" ${count === Number(guests) ? 'selected' : ''}>${count} ${count === 1 ? 'guest' : 'guests'}</option>`;
  }).join('');
  bookingError.textContent = '';
  document.querySelector('#bookingFormView').hidden = false;
  document.querySelector('#confirmationView').hidden = true;
  bookingModal.showModal();
}

async function submitBooking(event) {
  event.preventDefault();
  bookingError.textContent = '';
  const { checkIn, checkOut } = getSearchValues();
  const formValues = Object.fromEntries(new FormData(bookingForm).entries());
  const button = document.querySelector('#confirmBooking');
  button.disabled = true;
  button.textContent = 'Confirming…';
  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formValues, checkIn, checkOut })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to create booking.');
    document.querySelector('#bookingFormView').hidden = true;
    document.querySelector('#confirmationView').hidden = false;
    document.querySelector('#confirmationReference').textContent = data.booking.reference;
    document.querySelector('#confirmationTotal').textContent = `${data.booking.nights} nights · ${formatMoney(data.booking.totalPrice)} before taxes`;
    searchRooms();
  } catch (error) {
    bookingError.textContent = error.message;
  } finally {
    button.disabled = false;
    button.innerHTML = 'Confirm reservation <span aria-hidden="true">→</span>';
  }
}

async function cancelBooking(event) {
  event.preventDefault();
  const errorElement = document.querySelector('#cancelError');
  errorElement.textContent = '';
  const reference = document.querySelector('#referenceCode').value.trim().toUpperCase();
  const button = event.submitter;
  button.disabled = true;
  button.textContent = 'Cancelling…';
  try {
    const response = await fetch(`/api/bookings/${encodeURIComponent(reference)}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Unable to cancel booking.');
    manageModal.close();
    document.querySelector('#cancelForm').reset();
    showToast(data.message);
    searchRooms();
  } catch (error) {
    errorElement.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = 'Cancel booking';
  }
}

searchForm.addEventListener('submit', searchRooms);
roomsGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-room-id]');
  if (button) openBooking(button.dataset.roomId);
});
bookingForm.addEventListener('submit', submitBooking);
document.querySelector('#cancelForm').addEventListener('submit', cancelBooking);
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => document.querySelector(`#${button.dataset.close}`).close()));
document.querySelectorAll('#manageBookingButton, #footerManageBooking').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#cancelError').textContent = '';
  manageModal.showModal();
}));
document.querySelector('#checkIn').addEventListener('change', (event) => {
  const checkOut = document.querySelector('#checkOut');
  checkOut.min = event.target.value;
  if (checkOut.value <= event.target.value) {
    const nextDay = new Date(`${event.target.value}T00:00:00`);
    nextDay.setDate(nextDay.getDate() + 1);
    checkOut.value = isoDate(nextDay);
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

setInitialDates();
searchRooms();
