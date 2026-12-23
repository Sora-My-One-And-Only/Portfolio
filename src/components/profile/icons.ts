import {
  Camera,
  Compass,
  Film,
  Gamepad2,
  MessageCircleQuestion,
  Mountain,
  Trophy,
  Tv,
  UserRound,
  Wrench,
} from 'lucide-react';
import type { InterestIconId } from '../../content/profile/interests';
import type { ProfileTopic } from '../../content/profile';

export const TOPIC_ICONS: Record<ProfileTopic, typeof Trophy> = {
  intro: UserRound,
  qa: MessageCircleQuestion,
  playlog: Gamepad2,
  skills: Wrench,
};

export const INTEREST_ICONS: Record<InterestIconId, typeof Trophy> = {
  game: Gamepad2,
  anime: Tv,
  movie: Film,
  photo: Camera,
  mountain: Mountain,
  travel: Compass,
};
