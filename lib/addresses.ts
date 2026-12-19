export type SavedAddress = {
  id: string;
  recipient_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  region: string | null;
  country_code: string;
  delivery_instructions: string | null;
  is_default: boolean;
};
