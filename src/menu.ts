import americano from './images/americano.jpg'
import coldBrew from './images/cold-brew.jpg'
import espresso from './images/espresso.jpg'
import latte from './images/latte.jpg'

export type Drink = { name: string; about: string; price: number; image: string }

export const menu: Drink[] = [
  { name: 'Espresso', about: 'Two short shots, rich and strong', price: 3, image: espresso },
  { name: 'Americano', about: 'Espresso with hot water', price: 3.5, image: americano },
  { name: 'Latte', about: 'Espresso with steamed milk', price: 4.5, image: latte },
  { name: 'Cold brew', about: 'Brewed cold overnight, over ice', price: 4, image: coldBrew },
]
