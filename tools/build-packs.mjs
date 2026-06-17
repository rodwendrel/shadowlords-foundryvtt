import fs from 'fs';
import path from 'path';

// Utility to clean cite tags
const cleanStr = (str) => {
  if (!str) return "";
  return str.replace(/\[cite_start\]/g, '').replace(/\[cite:\s*[\d,\s]*\]/g, '').replace(/\*/g, '').trim();
};

const generateId = () => {
  return Math.random().toString(36).substring(2, 18).padEnd(16, '0');
};

const md = fs.readFileSync('shadowlords.md', 'utf-8');
const lines = md.split('\n');

const packsDir = 'packs';
if (!fs.existsSync(packsDir)) fs.mkdirSync(packsDir);

const abilities = [];
const weapons = [];
const armors = [];
const gear = [];

let currentSection = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  if (line.includes('### Descrição das Habilidades')) currentSection = 'abilities';
  else if (line.includes('### Tabela de Armas')) currentSection = 'weapons';
  else if (line.includes('### Tabela de Armaduras')) currentSection = 'armors';
  else if (line.includes('### Equipamentos Gerais')) currentSection = 'gear';
  else if (line.startsWith('### ')) currentSection = null;

  if (!line) continue;

  if (currentSection === 'abilities' && line.startsWith('* ')) {
    const match = line.match(/\* (?:\[cite_start\])?\*\*([^:]+):\*\* (.*)/);
    if (match) {
      abilities.push({
        _id: generateId(),
        name: cleanStr(match[1]),
        type: "ability",
        system: {
          description: cleanStr(match[2]),
          effect: ""
        }
      });
    }
  }

  if (currentSection === 'weapons' && line.startsWith('|') && !line.includes('Armas de Corpo a Corpo') && !line.includes('Armas de Distância') && !line.includes('---')) {
    const cols = line.split('|').map(s => s.trim()).filter(s => s);
    if (cols.length === 5) {
      const name = cleanStr(cols[0]);
      const damage = cleanStr(cols[1]);
      const requiredSkill = cleanStr(cols[2]).replace(' e ', '/').split('/')[0].trim(); // Pega a primeira perícia se houver "Arremesso e Luta"
      const damageType = cleanStr(cols[3]);
      const cost = parseInt(cleanStr(cols[4]).replace(/\D/g, '')) || 0;
      
      const isRanged = name.includes('Arco') || name.includes('Besta') || name.includes('Funda');

      weapons.push({
        _id: generateId(),
        name: name,
        type: "weapon",
        system: {
          description: "",
          damage: damage,
          damageType: damageType,
          weaponType: isRanged ? "ranged" : "melee",
          requiredSkill: requiredSkill,
          cost: cost,
          equipped: false
        }
      });
    }
  }

  if (currentSection === 'armors' && line.startsWith('|') && !line.includes('Armadura / Escudo') && !line.includes('---')) {
    const cols = line.split('|').map(s => s.trim()).filter(s => s);
    if (cols.length === 4) {
      const name = cleanStr(cols[0]);
      const defenseBonus = parseInt(cleanStr(cols[1]).replace('+', '')) || 0;
      const special = cleanStr(cols[2]);
      const cost = parseInt(cleanStr(cols[3]).replace(/\D/g, '')) || 0;

      // Parse special protection
      let formula = "";
      let durMax = 0;
      
      // "Reduz dano Cortante/Perfurante em até $1d3+3$ por até $1d3+3$ vezes"
      const formulaMatch = special.match(/em até \$?([^$ ]+)\$?/);
      if (formulaMatch) formula = formulaMatch[1];

      const slashing = special.toLowerCase().includes('cortante');
      const piercing = special.toLowerCase().includes('perfurante');
      const bludgeoning = special.toLowerCase().includes('contundente');

      armors.push({
        _id: generateId(),
        name: name,
        type: "armor",
        system: {
          description: special,
          defenseBonus: defenseBonus,
          reductionFormula: formula,
          durability: { value: 0, max: 0 },
          protectionTypes: {
            slashing: slashing,
            piercing: piercing,
            bludgeoning: bludgeoning,
            occult: false
          },
          specialProtection: special,
          cost: cost,
          equipped: false
        }
      });
    }
  }

  if (currentSection === 'gear' && line.startsWith('* ')) {
    const match = line.match(/\* (?:\[cite_start\])?([^:]+): (.*)/);
    if (match) {
      const name = cleanStr(match[1]);
      const costStr = cleanStr(match[2]);
      const cost = parseInt(costStr.replace(/\D/g, '')) || 0;
      gear.push({
        _id: generateId(),
        name: name,
        type: "gear",
        system: {
          description: "",
          quantity: 1,
          cost: cost
        }
      });
    }
  }
}

// Second pass for Origens and Ocupações
const origins = [];
const occupations = [];
let parsingOrigens = false;
let parsingOcupacoes = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  if (line.includes('### Origem ($1d66$)')) { parsingOrigens = true; parsingOcupacoes = false; }
  else if (line.includes('### Ocupações ($1d66$)')) { parsingOcupacoes = true; parsingOrigens = false; }
  else if (line.startsWith('### ')) { parsingOrigens = false; parsingOcupacoes = false; }

  if (parsingOcupacoes && line.startsWith('|') && !line.includes('Ocupação') && !line.includes('---')) {
    const cols = line.split('|').map(s => s.trim()).filter(s => s);
    if (cols.length === 4) {
      const roll = cleanStr(cols[0]);
      const name = cleanStr(cols[1]);
      const weapon = cleanStr(cols[2]);
      const skills = cleanStr(cols[3]);
      
      occupations.push({
        _id: generateId(),
        name: name,
        type: "occupation",
        system: {
          description: `Rolagem: ${roll}`,
          startingWeapon: weapon,
          skills: skills
        }
      });
    }
  }

  if (parsingOrigens && line.startsWith('* ')) {
    const match = line.match(/\* \*\*[\d-]+\s+\|\s+(?:\[cite_start\])?([^*]+):\*\* (.*)/);
    if (match) {
      const name = cleanStr(match[1]);
      const skills = cleanStr(match[2]);
      origins.push({
        _id: generateId(),
        name: name,
        type: "origin",
        system: {
          description: "",
          skills: skills
        }
      });
    }
  }
}

const writePack = (filename, items) => {
  const content = items.map(item => JSON.stringify(item)).join('\n');
  fs.writeFileSync(path.join(packsDir, filename), content);
  console.log(`Created ${filename} with ${items.length} items.`);
};

writePack('habilidades.db', abilities);
writePack('armas.db', weapons);
writePack('armaduras.db', armors);
writePack('equipamentos.db', gear);
writePack('origens.db', origins);
writePack('ocupacoes.db', occupations);
