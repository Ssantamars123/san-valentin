import pizzaImg from "./assets/quiz/pizza.jpeg";
import sushiImg from "./assets/quiz/sushi.jpg";
import pastaImg from "./assets/quiz/pasta.jpg";

import ps5Img from "./assets/quiz/ps5.jpg";
import motoImg from "./assets/quiz/moto.jpeg";
import papaImg from "./assets/quiz/papa.jpeg";
import noviaImg from "./assets/quiz/novia.jpeg";

import rioClaroImg from "./assets/quiz/rioclaro.jpg";
import doradalImg from "./assets/quiz/doradal.jpg";
import cartagenaImg from "./assets/quiz/cartagena.jpg";

export const QUIZ_QUESTIONS = [
  {
    q: "¿Cuál es mi comida fav?",
    options: [
      { text: "Pipzaaaa 🍕", img: pizzaImg },
      { text: "Chuchi 🍣", img: sushiImg },
      { text: "Pasta 🍝", img: pastaImg }, // ✅ Correcta
    ],
    correct: 2,
  },
  {
    q: "¿Cuál es mi pasatiempo fav?",
    options: [
      { text: "Jugar play 🎮", img: ps5Img },
      { text: "Montar en moto 🏍️", img: motoImg },
      { text: "Estar con mi papá 👨‍👦", img: papaImg },
      { text: "Estar con mi princesa hermosa 💖", img: noviaImg }, // ✅ Correcta
    ],
    correct: 3,
  },
  {
    q: "¿Cuál fue nuestro primer paseitooooo? (capciosa 😈)",
    options: [
      { text: "Río Claro", img: rioClaroImg },
      { text: "Doradal", img: doradalImg }, // ✅ Correcta
      { text: "Cartagena", img: cartagenaImg },
    ],
    correct: 1,
  },
];
