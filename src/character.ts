import { getRewardBalance } from './quizProgress';
type Category = 'animals' | 'outfits' | 'accessories';

type Character = {
  animal: string;
  outfit: string;
  colour: string;
  accessory: string;
};
const animals = ['Fox', 'Badger', 'Hedgehog', 'Otter'];
const defaults: Character = {
  animal: 'Hedgehog',
  outfit: 'School Uniform',
  colour: '#b6a0d4',
  accessory: 'None'
};

const outfits = [
  'School Uniform',
  'No Outfit',
  'Casual Shirt',
  'Hoodie',
  'Sports Kit',
  'Blazer',
  'Jacket'
];
const accessories = ['None', 'Glasses', 'Bow Tie', 'Cap', 'Crown', 'Headphones'];

function isLocked(category: Category, item: string): boolean {
  return category === 'outfits' ? !['School Uniform', 'No Outfit'].includes(item)
    : category === 'accessories' ? item !== 'None' : false;
}

let category: Category = 'animals';
let character: Character = { ...defaults };

try {
  const saved = JSON.parse(localStorage.getItem('btb-character') || 'null');
  if (saved && typeof saved === 'object') {
    character = {
  animal: animals.includes(saved.animal)
    ? saved.animal
    : defaults.animal,

  outfit: !isLocked('outfits', saved.outfit) && outfits.includes(saved.outfit)
    ? saved.outfit
    : defaults.outfit,

  colour: defaults.colour,

  accessory: !isLocked('accessories', saved.accessory) && accessories.includes(saved.accessory)
    ? saved.accessory
    : defaults.accessory
};
  }
} catch {
  character = { ...defaults };
}



function animalTail(animal: string): string {
  switch (animal) {
    case 'Fox':
      return `
        <path d="M125 207
                 Q172 225 183 181
                 Q190 155 166 143
                 Q169 174 145 180
                 L125 185Z"
          fill="#c97839"
          stroke="#51465b"
          stroke-width="3"/>

        <path d="M166 143
                 Q190 155 183 181
                 L166 173
                 L174 164
                 Q173 151 166 143Z"
          fill="#fff1dc"/>
      `;

    case 'Badger':
      return `
        <path d="M125 194
                 Q155 181 159 197
                 Q158 211 128 211Z"
          fill="#77747c"
          stroke="#51465b"
          stroke-width="3"/>
      `;

    case 'Hedgehog':
      return `
        <ellipse cx="139" cy="204"
          rx="12" ry="9"
          fill="#b98a71"
          stroke="#51465b"
          stroke-width="3"/>
      `;

    case 'Otter':
      return `
        <path d="M124 196
                 Q153 213 175 194
                 Q187 182 190 170
                 Q193 198 174 215
                 Q148 235 120 212Z"
          fill="#956b4c"
          stroke="#51465b"
          stroke-width="3"/>
      `;

    default:
      return '';
  }
}



function animalHead(animal: string): string {
  if (animal === 'Fox') {
    return `
      <!-- Fox ears -->
      <path d="M52 77 L54 20 L85 53
               M148 77 L146 20 L115 53"
        fill="#c97839"
        stroke="#51465b"
        stroke-width="4"
        stroke-linejoin="round"/>

      <!-- Inner ears -->
      <path d="M61 62 L62 39 L79 58
               M139 62 L138 39 L121 58"
        fill="#f0b6c4"
        stroke="#51465b"
        stroke-width="2"/>

      <!-- Fox head -->
      <path d="M52 75
               Q59 48 100 47
               Q141 48 148 75
               Q157 108 137 132
               L100 151
               L63 132
               Q43 108 52 75Z"
        fill="#c97839"
        stroke="#51465b"
        stroke-width="4"/>

      <!-- White fox cheeks -->
      <path d="M53 105
               Q75 112 100 128
               Q125 112 147 105
               Q137 137 100 151
               Q63 137 53 105Z"
        fill="#fff1dc"/>
    `;
  }

    
  if (animal === 'Badger') {
    return `
     <!-- Badger ears -->
     <circle cx="57" cy="55" r="17"
         fill="#35343c"
         stroke="#51465b"
         stroke-width="3"/>

     <circle cx="143" cy="55" r="17"
         fill="#35343c"
         stroke="#51465b"
         stroke-width="3"/>

     <!-- Inner ears -->
     <circle cx="57" cy="55" r="10" fill="#85818a"/>
     <circle cx="143" cy="55" r="10" fill="#85818a"/>

      <!-- Narrow badger head -->
      <path d="M50 77
         Q54 44 100 44
         Q146 44 150 77
         Q154 105 136 127
         L115 145
         Q100 155 85 145
         L64 127
         Q46 105 50 77Z"
                  fill="#e8e5dc"
                  stroke="#51465b"
                  stroke-width="4"/>

      <!-- Left facial stripe -->
<path d="M62 54
         Q70 47 79 48
         Q84 72 86 94
         Q87 116 96 131
         L87 140
         Q72 127 65 107
         Q57 82 62 54Z"
  fill="#35343c"/>

<!-- Right facial stripe -->
<path d="M138 54
         Q130 47 121 48
         Q116 72 114 94
         Q113 116 104 131
         L113 140
         Q128 127 135 107
         Q143 82 138 54Z"
  fill="#35343c"/>

   <!-- Pointed muzzle -->
<ellipse cx="100" cy="130"
  rx="17" ry="17"
  fill="#f4f0e8"/>
    `;
  }

  



  if (animal === 'Hedgehog') {
    return `
      <!-- Hedgehog spines -->
      <path d="M47 115
               L35 103 L44 91
               L32 77 L46 69
               L40 51 L57 53
               L58 32 L76 42
               L87 24 L100 39
               L113 24 L124 42
               L142 32 L143 53
               L160 51 L154 69
               L168 77 L156 91
               L165 103 L153 115
               Q145 148 100 151
               Q55 148 47 115Z"
        fill="#604735"
        stroke="#51465b"
        stroke-width="4"
        stroke-linejoin="round"/>

      <!-- Hedgehog ears -->
      <circle cx="59" cy="85" r="13"
        fill="#b98a71"
        stroke="#51465b"
        stroke-width="3"/>
      <circle cx="141" cy="85" r="13"
        fill="#b98a71"
        stroke="#51465b"
        stroke-width="3"/>

      <!-- Hedgehog face -->
      <path d="M57 86
               Q62 57 100 57
               Q138 57 143 86
               Q151 117 132 135
               Q118 151 100 151
               Q82 151 68 135
               Q49 117 57 86Z"
        fill="#d6a77d"
        stroke="#51465b"
        stroke-width="3"/>

      <!-- Cream muzzle -->
      <ellipse cx="100" cy="123"
        rx="29" ry="23"
        fill="#f3dfc5"/>
    `;
  }




  if (animal === 'Otter') {
    return `
      <!-- Otter rounded ears -->
      <circle cx="58" cy="67" r="17"
        fill="#80583e"
        stroke="#51465b"
        stroke-width="4"/>

      <circle cx="142" cy="67" r="17"
        fill="#80583e"
        stroke="#51465b"
        stroke-width="4"/>

      <!-- Inner ears -->
      <circle cx="58" cy="67" r="9" fill="#c99880"/>
      <circle cx="142" cy="67" r="9" fill="#c99880"/>

      <!-- Otter head -->
      <path d="M51 83
               Q51 49 100 47
               Q149 49 149 83
               Q155 116 136 135
               Q120 151 100 151
               Q80 151 64 135
               Q45 116 51 83Z"
        fill="#956b4c"
        stroke="#51465b"
        stroke-width="4"/>

      <!-- Cream cheeks -->
      <path d="M57 108
               Q74 113 85 120
               Q100 113 115 120
               Q126 113 143 108
               Q140 139 100 150
               Q60 139 57 108Z"
        fill="#e8c9a6"/>

      <!-- Otter muzzle -->
      <ellipse cx="100" cy="122"
        rx="22" ry="14"
        fill="#f3dfc5"/>

      <!-- Whiskers -->
      <path d="M80 123 L58 118
               M80 128 L57 131
               M120 123 L142 118
               M120 128 L143 131"
        fill="none"
        stroke="#51465b"
        stroke-width="1.5"
        stroke-linecap="round"/>
    `;
  }

  return '';
}

function avatar() {



    const spritePaths: Record<string, string> = {
    Fox: 'Fox/FoxStandRight.png',
    Badger: 'badger/BadgerStandRight.png',
    Hedgehog: 'Hedgehog/HedgehogStandRight.png'
  };

  const sprite = spritePaths[character.animal];

  if (sprite) {
  return `
    <div style="
      position: relative;
      width: 200px;
      height: 250px;
      margin: auto;
    ">
      <img
        src="/images/UpdtCharacters/${sprite}"
        alt="${character.animal}"
        style="
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          image-rendering: pixelated;
        "
      />

      ${character.outfit === 'School Uniform' ? `
        <img
          src="/images/UpdtCharacters/Clothes/SchoolUnifromA/SchoolUnifromAStandRight.png"
          alt="School Uniform"
          style="
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: contain;
            image-rendering: pixelated;
            transform: ${character.animal === 'Hedgehog'
  ? 'translate(23px, -3px) scale(0.98)'
  : 'translate(28px, -3px) scale(0.98)'};
          "
        />
      ` : ''}
    </div>
  `;
}
  const outfit = character.outfit;
  const animal = character.animal;
  const uniform = outfit === 'School Uniform';
  const casual = outfit === 'Casual Shirt';
  const hoodie = outfit === 'Hoodie';

  const outfitColour = outfit === 'No Outfit' ? '#956b4c' : uniform
    ? '#637a91'
    : casual
      ? '#5bc0eb'
      : hoodie
        ? '#9a72bd'
        : '#65b7b2';

  const clothingDetails = uniform
    ? `
      <!-- White shirt collar -->
      <path d="M82 145 L100 163 L118 145 L110 178 H90Z"
        fill="#ffffff" stroke="#51465b" stroke-width="2"/>

      <!-- School tie -->
      <path d="M96 160 H104 L108 184 L100 194 L92 184Z"
        fill="#d65b6c" stroke="#51465b" stroke-width="1.5"/>

      <!-- Jacket buttons -->
      <circle cx="100" cy="199" r="2" fill="#ffffff"/>
    `
    : casual
      ? `
        <!-- T-shirt neckline -->
        <path d="M83 145 Q100 166 117 145"
          fill="none" stroke="#ffffff" stroke-width="5"/>

        <!-- Shirt design -->
        <path d="M88 181 L100 169 L112 181 L100 193Z"
          fill="#ecf39e"/>

        
      `
      : hoodie
        ? `
          <!-- Hoodie hood -->
          <path d="M76 144 Q100 178 124 144"
            fill="none" stroke="#e4d5ef" stroke-width="7"/>

          <!-- Drawstrings -->
          <path d="M89 165 V187 M111 165 V187"
            stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>

          <!-- Hoodie pocket -->
          <path d="M82 189 Q100 183 118 189 L121 207 H79Z"
            fill="#825da3" stroke="#51465b" stroke-width="2"/>
        `
        : '';

  return `
    <svg viewBox="0 0 200 250"
      role="img"
      aria-label="Your customised ${animal} character">

      <!-- Shadow -->
      <ellipse cx="100" cy="230" rx="54" ry="9"
        fill="currentColor" opacity=".15"/>

      
      <!-- Animal tail -->
      ${animalTail(animal)}

    <!-- Arms with sleeves -->
    <path d="M65 146 L50 199 L72 207 L84 170
         M135 146 L150 199 L128 207 L116 170"
          fill="${outfitColour}"
          stroke="#51465b"
          stroke-width="3"/>

${outfit !== 'No Outfit' ? `<!-- Sleeve cuffs -->
<path d="M51 190 L73 196
         M127 196 L149 190"
  fill="none"
  stroke="#51465b"
  stroke-width="3"/>` : ''}


      <!-- Clothing -->
      <path d="M70 145 Q100 133 130 145 L137 209 H63Z"
        fill="${outfitColour}"
        stroke="#51465b"
        stroke-width="3"/>

      ${clothingDetails}

      <!-- Legs and shoes -->
      <path d="M74 205 H96 V229 H74Z
               M104 205 H126 V229 H104Z"
        fill="#494253"
        stroke="#51465b"
        stroke-width="2"/>

            <!-- Animal head -->
      ${animalHead(animal)}
    
     
       <!-- Eyes -->
${animal === 'Badger' ? `
  <ellipse cx="78" cy="99" rx="7" ry="9"
    fill="#151419" stroke="#77747c" stroke-width="1"/>
  <ellipse cx="122" cy="99" rx="7" ry="9"
    fill="#151419" stroke="#77747c" stroke-width="1"/>

  <!-- White eye highlights -->
  <circle cx="76" cy="96" r="2.3" fill="#ffffff"/>
  <circle cx="120" cy="96" r="2.3" fill="#ffffff"/>
` : `
  <ellipse cx="78" cy="99" rx="5" ry="7" fill="#332c3c"/>
  <ellipse cx="122" cy="99" rx="5" ry="7" fill="#332c3c"/>
`}

      <!-- Nose -->
      <path d="M94 115 L106 115 L100 122Z" fill="#80566a"/>

      <!-- Mouth -->
      <path d="M100 122 Q91 133 85 124
               M100 122 Q109 133 115 124"
        fill="none"
        stroke="#51465b"
        stroke-width="2"/>

      <!-- Accessories -->
      ${character.accessory === 'Glasses' ? `
        <circle cx="78" cy="100" r="17"
          fill="none" stroke="#252532" stroke-width="4"/>
        <circle cx="122" cy="100" r="17"
          fill="none" stroke="#252532" stroke-width="4"/>
        <path d="M95 98 H105"
          stroke="#252532" stroke-width="4"/>
      ` : ''}

      ${character.accessory === 'Bow Tie' ? `
        <path d="M85 146 L100 155 L115 146
                 V164 L100 155 L85 164Z"
          fill="#e05c73"/>
      ` : ''}

      ${character.accessory === 'Cap' ? `
        <path d="M55 65 Q100 20 145 65
                 H165 V75 H55Z"
          fill="#5bc0eb"
          stroke="#51465b"
          stroke-width="3"/>
      ` : ''}

    </svg>
  `;
}


function saveCharacter() {
  try {
    localStorage.setItem('btb-character', JSON.stringify(character));
  } catch {
    // The preview still works if storage is unavailable.
  }
}



export function renderCharacterPage(): string {
  return `
    <section class="character-page">
      <div class="character-heading">
        <h1>Character Customisation</h1>
        <div class="character-points">⭐ ${getRewardBalance().toLocaleString('en-GB')} pts <small>Reward balance</small></div>
      </div>
      <p>Make your character your own before heading into the classroom!</p>

      <div class="character-layout">
        <div class="character-preview">
          <h2>Your Character</h2>
          <div id="avatar-preview">${avatar()}</div>
          <strong id="outfit-name">${character.animal} · ${character.outfit}</strong>
        </div>

        <div class="character-shop">
          
        <div class="character-tabs">
          <button type="button" data-category="animals">Animals</button>
          <button type="button" data-category="outfits">Outfits</button>
          <button type="button" data-category="accessories">Accessories</button>
       </div>

          <div id="character-options" class="character-options"></div>
          <p class="character-hint">More outfits and accessories are coming soon.</p>
        </div>
      </div>
      <a class="button" href="#student">← Back to Student Page</a>
    </section>
  `;
}


export function bindCharacterPage(): void {
  const options = document.querySelector<HTMLElement>('#character-options');

  function update() {
    document.querySelector<HTMLElement>('#avatar-preview')!.innerHTML = avatar();

    document.querySelector<HTMLElement>('#outfit-name')!.textContent =
      `${character.animal} · ${character.outfit}`;

    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach(button => {
      button.classList.toggle('active', button.dataset.category === category);
    });

    const items =
      category === 'animals' ? animals :
      category === 'outfits' ? outfits :
      accessories;

    if (options) {
      options.innerHTML = items.map((item, index) => {
        const locked = isLocked(category, item);
        const selected =
          category === 'animals' ? character.animal === item :
          category === 'outfits' ? character.outfit === item :
          character.accessory === item;

        const icon =
          category === 'animals'
            ? [
    '<img src="/images/UpdtCharacters/Fox/FoxStandRight.png" class="animal-icon" alt="Fox">',
    '<img src="/images/UpdtCharacters/badger/BadgerStandRight.png" class="animal-icon" alt="Badger">',
    '<img src="/images/UpdtCharacters/Hedgehog/HedgehogStandRight.png" class="animal-icon" alt="Hedgehog">',
    '🦦'
  ][index]
              : category === 'outfits'
               ? [
    '<img src="/images/UpdtCharacters/Clothes/SchoolUnifromA/SchoolUnifromAStandRight.png" class="animal-icon" alt="School Uniform">',
    '🚫',
    '👕',
    '🧥',
    '🏃',
    '🤵',
    '🧥'
  ][index]
                : ['✨', '👓', '🎀', '🧢', '👑', '🎧'][index];

        return `
          <button type="button"
            aria-pressed="${selected}"
            class="character-option ${selected ? 'selected' : ''}"
            data-item="${index}"
            ${locked ? 'disabled' : ''}>

            <span class="character-option-icon">
              ${icon}
            </span>

            <span>
              ${item}
            </span>

            ${locked ? '<span>🔒</span>' : selected ? '<span>✔</span>' : ''}
          </button>
        `;
      }).join('');
    }

    options?.querySelectorAll<HTMLButtonElement>('[data-item]').forEach(button => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.item);

        if (!Number.isInteger(index) || !items[index] || isLocked(category, items[index])) return;

        if (category === 'animals') character.animal = animals[index];
        if (category === 'outfits') character.outfit = outfits[index];
        if (category === 'accessories') character.accessory = accessories[index];

        saveCharacter();
        update();
      });
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach(button => {
    button.addEventListener('click', () => {
      category = button.dataset.category as Category;
      update();
    });
  });

  update();
}


   

