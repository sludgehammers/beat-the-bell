
type Category = 'outfits' | 'colours' | 'accessories';

type Character = {
  outfit: string;
  colour: string;
  accessory: string;
};

const defaults: Character = {
  outfit: 'School Uniform',
  colour: '#b6a0d4',
  accessory: 'None'
};

const outfits = ['School Uniform', 'Casual Shirt', 'Hoodie', 'Sports Kit', 'Blazer', 'Jacket'];
const colours = ['#b6a0d4', '#e5b98d', '#a0c9bd', '#d99ab1', '#a9bde8', '#d5c17d'];
const accessories = ['None', 'Glasses', 'Bow Tie', 'Cap', 'Crown', 'Headphones'];

let category: Category = 'outfits';
let character: Character = { ...defaults };

try {
  const saved = JSON.parse(localStorage.getItem('btb-character') || 'null');
  if (saved && typeof saved === 'object') {
    character = {
      outfit: outfits.includes(saved.outfit) ? saved.outfit : defaults.outfit,
      colour: colours.includes(saved.colour) ? saved.colour : defaults.colour,
      accessory: accessories.includes(saved.accessory) ? saved.accessory : defaults.accessory
    };
  }
} catch {
  character = { ...defaults };
}


function avatar() {
  const outfit = character.outfit;
  const uniform = outfit === 'School Uniform';
  const casual = outfit === 'Casual Shirt';
  const hoodie = outfit === 'Hoodie';

  const outfitColour = uniform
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
      aria-label="Your customised cat character">

      <!-- Shadow -->
      <ellipse cx="100" cy="230" rx="54" ry="9"
        fill="currentColor" opacity=".15"/>

      
    <!-- Arms with sleeves -->
    <path d="M65 146 L50 199 L72 207 L84 170
         M135 146 L150 199 L128 207 L116 170"
          fill="${outfitColour}"
          stroke="#51465b"
          stroke-width="3"/>

<!-- Sleeve cuffs -->
<path d="M51 190 L73 196
         M127 196 L149 190"
  fill="none"
  stroke="#51465b"
  stroke-width="3"/>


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

      <!-- Cat head -->
      <path d="M51 77 L58 22 L83 48
               Q100 42 117 48
               L142 22 L149 77
               Q157 111 140 132
               Q124 150 100 150
               Q76 150 60 132
               Q43 111 51 77Z"
        fill="${character.colour}"
        stroke="#51465b"
        stroke-width="4"/>

      <!-- Ears -->
      <path d="M62 67 L65 40 L82 59
               M138 67 L135 40 L118 59"
        fill="#f0b6c4"
        stroke="#51465b"
        stroke-width="2"/>

      <!-- Eyes -->
      <ellipse cx="78" cy="99" rx="5" ry="7" fill="#332c3c"/>
      <ellipse cx="122" cy="99" rx="5" ry="7" fill="#332c3c"/>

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
        <div class="character-points">⭐ 1,250 pts <small>Demo balance</small></div>
      </div>
      <p>Make your character your own before heading into the classroom!</p>

      <div class="character-layout">
        <div class="character-preview">
          <h2>Your Character</h2>
          <div id="avatar-preview">${avatar()}</div>
          <strong id="outfit-name">${character.outfit}</strong>
        </div>

        <div class="character-shop">
          <div class="character-tabs">
            <button type="button" data-category="outfits">Outfits</button>
            <button type="button" data-category="colours">Colours</button>
            <button type="button" data-category="accessories">Accessories</button>
          </div>
          <div id="character-options" class="character-options"></div>
          <p class="character-hint">Locked cosmetics will become available through revision rewards.</p>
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
    document.querySelector<HTMLElement>('#outfit-name')!.textContent = character.outfit;

    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach(button => {
      button.classList.toggle('active', button.dataset.category === category);
    });

    const items = category === 'outfits' ? outfits :
      category === 'colours' ? colours : accessories;

    if (options) {
      options.innerHTML = items.map((item, index) => {
        const locked = index >= 3;
        const selected = category === 'outfits' ? character.outfit === item :
          category === 'colours' ? character.colour === item :
          character.accessory === item;

        return `
          <button type="button" class="character-option ${selected ? 'selected' : ''}"
            data-item="${index}" ${locked ? 'disabled' : ''}>
            <span class="character-option-icon">
              ${category === 'colours'
                ? `<span class="colour-swatch" style="background:${item}"></span>`
                : category === 'outfits'
                  ? ['👔', '👕', '🧥', '🏃', '🤵', '🧥'][index]
                  : ['✨', '👓', '🎀', '🧢', '👑', '🎧'][index]}
            </span>
            <span>${category === 'colours' ? 'Colour ' + (index + 1) : item}</span>
            ${locked ? '<span>🔒</span>' : selected ? '<span>✔</span>' : ''}
          </button>
        `;
      }).join('');
    }

    options?.querySelectorAll<HTMLButtonElement>('[data-item]').forEach(button => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.item);
        if (index >= 3) return;
        if (category === 'outfits') character.outfit = outfits[index];
        if (category === 'colours') character.colour = colours[index];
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
