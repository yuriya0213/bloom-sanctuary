import { copy } from '@/constants/strings';

export function getRandomCatGreeting() {
  const greetings = copy.cat.greetings;
  const index = Math.floor(Math.random() * greetings.length);

  return greetings[index];
}
