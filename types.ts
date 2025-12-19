
export interface Participant {
  id: string;
  name: string;
  department: string;
  phone?: string;
  hasWon?: boolean;
}

export interface Prize {
  id: string;
  name: string;
  count: number;
  remainingCount: number;
  level: string; // 如：特等奖, 一等奖
  image?: string;
}

export interface Winner {
  participant: Participant;
  prize: Prize;
  drawTime: number;
}

export interface ReservedWinner {
  participantId: string;
  prizeId: string;
}

export interface AppState {
  participants: Participant[];
  prizes: Prize[];
  winners: Winner[];
  reservedWinners: ReservedWinner[];
  currentPrizeId: string | null;
}
