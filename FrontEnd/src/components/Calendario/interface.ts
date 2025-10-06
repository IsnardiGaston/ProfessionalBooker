export interface Icalendario {
  date: string;
  isCurrentMonth?: boolean;
  isToday?: boolean;
  isSelected?: boolean;
}

export interface IMeeting {
  id: number;
  date: string;
  time: string;
  datetime: string;
  name: string;
  imageUrl: string;
  location: string;
}
