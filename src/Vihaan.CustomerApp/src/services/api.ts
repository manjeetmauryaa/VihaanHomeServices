import { getAccessToken } from "./authStorage";
const API_BASE_URL = "http://192.168.1.54:5001";

export interface ServiceCategory {
  id: number;
  name: string;
  description: string;
  imageUrl: string | null;
  isActive: boolean;
}

export interface ServiceItem {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
  isActive: boolean;
}

export interface CustomerProfile {
  id: number;
  fullName: string;
  phoneNumber: string;
  email: string | null;
}

export interface UpdateCustomerProfileRequest {
  fullName: string;
  email: string | null;
}


export interface CustomerAddress {
  id: number;
  addressType: string;
  houseNumber: string;
  addressLine: string;
  landmark: string | null;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  latitude: number | null;
longitude: number | null;
}

export interface SaveCustomerAddressRequest {
  addressType: string;
  houseNumber: string;
  addressLine: string;
  landmark?: string | null;
  city: string;
  state: string;
  pinCode: string;
  latitude?: number | null;
longitude?: number | null;
}


export interface RequestOtpResponse {
  message: string;
  expiresInSeconds: number;
}

export interface VerifyOtpRequest {
  phoneNumber: string;
  otp: string;
  fullName?: string;
  email?: string;
}

export interface VerifyOtpResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  customer: CustomerProfile;
}

export interface CreateBookingRequest {
  serviceId: number;
  paymentMethod: 1 | 2;
  customerAddressId?: number; 
  scheduledAt: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
  notes?: string;
}

export interface BookingResponse {
  id: number;
  customerId: number;
  customerName: string;
  serviceId: number;
  serviceName: string;
  scheduledAt: string;
  addressLine: string;
  city: string;
  postalCode: string;
  notes: string | null;
  price: number;
  status: string;
  createdAt: string;
}


async function getApiData<T>(endpoint: string): Promise<T> {
  const accessToken = await getAccessToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : {}),
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}


async function authenticatedRequest<T>(
  endpoint: string,
  accessToken: string,
  method: "GET" | "PUT",
  body?: UpdateCustomerProfileRequest
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getCategories(): Promise<ServiceCategory[]> {
  return getApiData<ServiceCategory[]>("/api/categories");
}

export async function getServices(): Promise<ServiceItem[]> {
  return getApiData<ServiceItem[]>("/api/services");
}

export async function getMyProfile(
  accessToken: string
): Promise<CustomerProfile> {
  return authenticatedRequest<CustomerProfile>(
    "/api/customers/me",
    accessToken,
    "GET"
  );
}

export async function updateMyProfile(
  accessToken: string,
  profile: UpdateCustomerProfileRequest
): Promise<{ message: string; customer: CustomerProfile }> {
  return authenticatedRequest(
    "/api/customers/me",
    accessToken,
    "PUT",
    profile
  );
}


async function addressRequest<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: SaveCustomerAddressRequest
): Promise<T> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to manage your addresses.");
  }
console.log("Coordinates sent to API:", {
  latitude: body?.latitude,
  longitude: body?.longitude,
});
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Address request failed: ${response.status} - ${errorText}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return text ? JSON.parse(text) as T : undefined as T;
}

export async function getMyAddresses(): Promise<CustomerAddress[]> {
  return addressRequest<CustomerAddress[]>(
    "/api/customers/me/addresses",
    "GET"
  );
}

export async function addMyAddress(
  address: SaveCustomerAddressRequest
): Promise<CustomerAddress> {
  return addressRequest<CustomerAddress>(
    "/api/customers/me/addresses",
    "POST",
    address
  );
}

export async function updateMyAddress(
  id: number,
  address: SaveCustomerAddressRequest
): Promise<CustomerAddress> {
  return addressRequest<CustomerAddress>(
    `/api/customers/me/addresses/${id}`,
    "PUT",
    address
  );
}

export async function deleteMyAddress(id: number): Promise<void> {
  return addressRequest<void>(
    `/api/customers/me/addresses/${id}`,
    "DELETE"
  );
}

export async function setDefaultAddress(id: number): Promise<void> {
  return addressRequest<void>(
    `/api/customers/me/addresses/${id}/default`,
    "PUT"
  );
}


export async function requestOtp(
  phoneNumber: string
): Promise<RequestOtpResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/customers/request-otp`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ phoneNumber }),
    }
  );

  if (!response.ok) {
    throw new Error(`OTP request failed: ${response.status}`);
  }

  return response.json() as Promise<RequestOtpResponse>;
}

export async function verifyOtp(
  request: VerifyOtpRequest
): Promise<VerifyOtpResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/customers/verify-otp`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );

  if (!response.ok) {
  const errorText = await response.text();

  console.log("OTP verification API error:", response.status, errorText);

  throw new Error(
    `OTP verification failed: ${response.status} - ${errorText}`
  );
}

  return response.json() as Promise<VerifyOtpResponse>;
}

export async function createBooking(
  booking: CreateBookingRequest
): Promise<BookingResponse> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login before booking a service.");
  }
  const response = await fetch(`${API_BASE_URL}/api/bookings`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    
    body: JSON.stringify(booking),
    
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Booking failed: ${response.status} - ${errorText}`
    );
  }

  return response.json() as Promise<BookingResponse>;
}

export interface RazorpayOrder {
  order_id: string;
  amount: number;
  currency: string;
}

export interface VerifyRazorpayPaymentRequest {
  bookingId: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function createPaymentOrder(
  bookingId: number
): Promise<RazorpayOrder> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login before starting a payment.");
  }

  const response = await fetch(`${API_BASE_URL}/api/payments/create-order`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ bookingId }),
  });

  if (!response.ok) {
    throw new Error(
      `Unable to create payment order: ${response.status} - ${await response.text()}`
    );
  }

  return response.json() as Promise<RazorpayOrder>;
}

export async function verifyRazorpayPayment(
  payment: VerifyRazorpayPaymentRequest
): Promise<void> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to verify the payment.");
  }

  const response = await fetch(`${API_BASE_URL}/api/payments/verify-payment`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payment),
  });

  if (!response.ok) {
    throw new Error(
      `Payment verification failed: ${response.status} - ${await response.text()}`
    );
  }
}


export interface CustomerBooking {
  id: number;
  customerId: number;
  customerName: string;
  serviceId: number;
  customerAddressId: number | null;
  serviceName: string;
  scheduledAt: string;
  addressLine: string;
  city: string;
  postalCode: string;
  price: number;
  status: string;
  professionalId: number | null;
  professionalName: string | null;
  professionalPhoneNumber: string | null;
  professionalExperienceYears: number | null;
  professionalProfileImageUrl: string | null;
  assignedAt: string | null;
  createdAt: string;
}

export interface BookingStatusHistory {
  status: string;
  changedAt: string;
  changedByRole: string | null;
}

export interface CustomerNotification {
  id: number;
  bookingId: number | null;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export async function getNotifications(): Promise<CustomerNotification[]> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view notifications.");
  }

  const response = await fetch(`${API_BASE_URL}/api/notifications`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Unable to load notifications: ${response.status}`
    );
  }

  return response.json() as Promise<CustomerNotification[]>;
}

export async function getUnreadNotificationCount(): Promise<number> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view notifications.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/notifications/unread-count`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to load unread notification count: ${response.status}`
    );
  }

  const data: { unreadCount: number } = await response.json();

  return data.unreadCount;
}

export async function markNotificationAsRead(
  notificationId: number
): Promise<void> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to update notifications.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/notifications/${notificationId}/read`,
    {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to mark notification as read: ${response.status}`
    );
  }
}


export async function markAllNotificationsAsRead(): Promise<number> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to update notifications.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/notifications/read-all`,
    {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to mark all notifications as read: ${response.status}`
    );
  }

  const data: { updatedCount: number } = await response.json();

  return data.updatedCount;
}

export async function getMyBookings(): Promise<CustomerBooking[]> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view your bookings.");
  }

  const customer = await getMyProfile(accessToken);

  const response = await fetch(
    `${API_BASE_URL}/api/bookings/customer/${customer.id}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Unable to load bookings: ${response.status} - ${errorText}`
    );
  }

  return response.json() as Promise<CustomerBooking[]>;
}


export async function getBookingById(
  bookingId: number
): Promise<CustomerBooking> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view booking details.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Unable to load booking: ${response.status} - ${errorText}`
    );
  }

  return response.json() as Promise<CustomerBooking>;
}
export async function getBookingStatusHistory(
  bookingId: number
): Promise<BookingStatusHistory[]> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view booking history.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/status-history`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Unable to load booking history: ${response.status} - ${errorText}`
    );
  }

  return response.json() as Promise<BookingStatusHistory[]>;
}
export async function cancelBooking(
  bookingId: number
): Promise<void> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to cancel booking.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/cancel`,
    {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Unable to cancel booking: ${response.status} - ${errorText}`
    );
  }
}




export interface CreateProfessionalReviewRequest {
  bookingId: number;
  rating: number;
  comment?: string;
}

export async function submitProfessionalReview(
  review: CreateProfessionalReviewRequest
): Promise<void> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to submit a review.");
  }

  const response = await fetch(`${API_BASE_URL}/api/reviews`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(review),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Unable to submit review: ${response.status} - ${errorText}`
    );
  }
}


export interface BookingReviewResponse {
  hasReview: boolean;
  review: {
    id: number;
    bookingId: number;
    rating: number;
    comment: string | null;
    createdAt: string;
  } | null;
}

export async function getBookingReview(
  bookingId: number
): Promise<BookingReviewResponse> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to check your review.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/reviews/booking/${bookingId}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Unable to check review: ${response.status}`);
  }

  return response.json() as Promise<BookingReviewResponse>;
}
export interface ProfessionalReviewsResponse {
  professionalId: number;
  totalReviews: number;
  averageRating: number;
  reviews: {
    id: number;
    bookingId: number;
    customerName: string;
    serviceName: string;
    rating: number;
    comment: string | null;
    createdAt: string;
  }[];
}

export async function getProfessionalReviews(
  professionalId: number
): Promise<ProfessionalReviewsResponse> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view reviews.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/reviews/professional/${professionalId}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
  `Unable to load reviews: ${response.status} - ${await response.text()}`
);
  }

  return response.json() as Promise<ProfessionalReviewsResponse>;
}


export interface ProfessionalProfileResponse {
  id: number;
  fullName: string;
  profileImageUrl: string | null;
  experienceYears: number;
  services: {
    serviceId: number;
    serviceName: string;
  }[];
}

export async function getProfessionalProfile(
  professionalId: number
): Promise<ProfessionalProfileResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/professionals/${professionalId}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to load professional profile: ${response.status}`
    );
  }

  return response.json() as Promise<ProfessionalProfileResponse>;
}

export interface CustomerProfessional {
  id: number;
  fullName: string;
  profileImageUrl: string | null;
  experienceYears: number;
  services: {
    serviceId: number;
    serviceName: string;
  }[];
  averageRating: number;
  totalReviews: number;
}

export async function getCustomerProfessionals(): Promise<CustomerProfessional[]> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login to view professionals.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/professionals/customer`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Unable to load professionals: ${response.status}`
    );
  }

  return response.json() as Promise<CustomerProfessional[]>;
}


export async function registerPushToken(
  expoPushToken: string
): Promise<void> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login before registering push notifications.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/notifications/push-token`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        expoPushToken,
        platform: "Android",
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Push token registration failed (${response.status}): ${errorText}`
    );
  }
}

export async function testPushNotification(): Promise<string> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Please login first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/notifications/test-push`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Test push failed (${response.status}): ${errorText}`
    );
  }

  const result = await response.json();
  return result.message;
}



export interface WalletSummary {
  walletBalance: number;
  rewardPoints: number;
}

export interface WalletTransaction {
  id: number;
  transactionType: string;
  amount: number;
  balanceAfterTransaction: number;
  description: string | null;
  createdAt: string;
}

export interface RewardTransaction {
  id: number;
  transactionType: string;
  points: number;
  balanceAfterTransaction: number;
  description: string | null;
  createdAt: string;
}

export async function getWalletSummary(): Promise<WalletSummary> {
  return getApiData<WalletSummary>("/api/wallet/summary");
}

export async function getWalletTransactions(): Promise<WalletTransaction[]> {
  return getApiData<WalletTransaction[]>("/api/wallet/transactions");
}

export async function getRewardTransactions(): Promise<RewardTransaction[]> {
  return getApiData<RewardTransaction[]>("/api/wallet/rewards");
}




