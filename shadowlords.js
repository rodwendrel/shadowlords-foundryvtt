import { ShadowlordsActor } from "./module/documents/actor.mjs";
import { ShadowlordsItem } from "./module/documents/item.mjs";
import { 
  ShadowlordsCharacterData, 
  ShadowlordsMonsterData 
} from "./module/data/actor-data.mjs";
import { 
  ShadowlordsWeaponData, 
  ShadowlordsArmorData, 
  ShadowlordsAbilityData, 
  ShadowlordsSpellData, 
  ShadowlordsGearData,
  ShadowlordsOriginData,
  ShadowlordsOccupationData
} from "./module/data/item-data.mjs";
import { ShadowlordsActorSheet } from "./module/sheets/actor-sheet.mjs";
import { ShadowlordsMonsterSheet } from "./module/sheets/monster-sheet.mjs";
import { ShadowlordsItemSheet } from "./module/sheets/item-sheet.mjs";

Hooks.once('init', async function() {
  console.log("Shadowlords | Inicializando Sistema Shadowlords 3e");

  CONFIG.Actor.documentClass = ShadowlordsActor;
  CONFIG.Item.documentClass = ShadowlordsItem;

  CONFIG.Actor.dataModels = {
    character: ShadowlordsCharacterData,
    monster: ShadowlordsMonsterData
  };

  CONFIG.Item.dataModels = {
    weapon: ShadowlordsWeaponData,
    armor: ShadowlordsArmorData,
    ability: ShadowlordsAbilityData,
    spell: ShadowlordsSpellData,
    gear: ShadowlordsGearData,
    origin: ShadowlordsOriginData,
    occupation: ShadowlordsOccupationData
  };

  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("shadowlords", ShadowlordsActorSheet, { types: ["character"], makeDefault: true });
  Actors.registerSheet("shadowlords", ShadowlordsMonsterSheet, { types: ["monster"], makeDefault: true });

  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("shadowlords", ShadowlordsItemSheet, { makeDefault: true });
});

Hooks.on("renderChatMessage", (message, html, data) => {
  html.find('.burn-pv').click(async ev => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const actorId = btn.data("actorId");
    const needed = parseInt(btn.data("needed"));
    const actor = game.actors.get(actorId);

    if (!actor) return;
    
    if (actor.system.health.value >= needed) {
      await actor.update({ "system.health.value": actor.system.health.value - needed });
      
      const newContent = message.content
        .replace(/<span style='color: red; font-weight: bold;'>Falha!<\/span>/, "<span style='color: green; font-weight: bold;'>Sucesso (Forçado)!</span>")
        .replace(/<span style='color: red; font-weight: bold;'>Erro!<\/span>/, "<span style='color: green; font-weight: bold;'>Acerto (Forçado)!</span>")
        .replace(/<button class="burn-pv".*?<\/button>/, `<p style="color: green; font-weight: bold; margin-top: 10px;">${needed} PV queimados para garantir o sucesso!</p>`);
      
      await message.update({ content: newContent });
    } else {
      ui.notifications.warn("PV insuficientes para forçar o sucesso!");
    }
  });

  html.find('.burn-stability').click(async ev => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const actorId = btn.data("actorId");
    const needed = parseInt(btn.data("needed"));
    const actor = game.actors.get(actorId);

    if (!actor) return;
    
    if (actor.system.stability.value >= needed) {
      await actor.update({ "system.stability.value": actor.system.stability.value - needed });
      
      const newContent = message.content
        .replace(/<span style='color: red; font-weight: bold;'>Falha!<\/span>/, "<span style='color: green; font-weight: bold;'>Sucesso (Forçado)!</span>")
        .replace(/<button class="burn-stability".*?<\/button>/, `<p style="color: green; font-weight: bold; margin-top: 10px;">${needed} Estabilidade queimada para garantir o sucesso!</p>`);
      
      await message.update({ content: newContent });
    } else {
      ui.notifications.warn("Estabilidade insuficiente para forçar o sucesso!");
    }
  });

  html.find('.roll-damage').click(async ev => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const itemId = btn.data("itemId");
    const actorId = btn.data("actorId");
    
    const actor = game.actors.get(actorId);
    if (!actor) return;
    const item = actor.items.get(itemId);
    if (!item) return;

    // Importing dynamically to avoid circular dependencies if any, though dice.mjs is clean
    const { DiceHelper } = await import("./module/helpers/dice.mjs");
    await DiceHelper.rollWeaponDamage(actor, item);
    
    // Optionally remove the damage button after rolling
    const newContent = message.content.replace(/<button class="roll-damage".*?<\/button>/, `<p style="color: gray; font-style: italic; margin-top: 10px;">Dano já rolado.</p>`);
    await message.update({ content: newContent });
  });
});

/* Lógica de Criptografia por Sintonia */
function checkSintonia(documentName) {
  if (!documentName) return null;
  const match = documentName.match(/\[Sintonia:\s*(\d+)\]/i) || documentName.match(/\[Sintonia\s*(\d+)\]/i);
  if (match) {
    return parseInt(match[1]);
  }
  return null;
}

function applyCrypticJournal(app, html, data) {
  const doc = app.document || app.object;
  const docName = doc?.name || "";
  const parentName = doc?.parent?.name || "";
  const reqSintonia = checkSintonia(docName) || checkSintonia(parentName);
  
  if (reqSintonia !== null) {
    const actor = game.user.character;
    const currentSintonia = actor ? (actor.system?.sintonia?.value || 0) : 0;
    
    if (game.user.isGM || currentSintonia >= reqSintonia) {
      // Tem acesso
      if (html.find('.sintonia-tag').length === 0) {
        const titleTarget = html.find('.window-title').length ? html.find('.window-title') : html.find('.journal-page-header h1');
        titleTarget.append(` <span class="sintonia-tag" style="color: #ff5555; font-size: 0.8em;">[Requer Sintonia ${reqSintonia}]</span>`);
      }
    } else {
      // Não tem acesso
      let contentContainer = html.find('.journal-page-content');
      if (contentContainer.length === 0) contentContainer = html.find('.journal-entry-content');
      if (contentContainer.length === 0) contentContainer = html.find('.window-content');
      if (contentContainer.length === 0) contentContainer = html;
      
      contentContainer.empty();
      contentContainer.append(`
        <div style="padding: 20px; text-align: center; height: 100%; display: flex; flex-direction: column; justify-content: center; background: #111;">
          <h2 style="color: #ff5555; font-family: sans-serif;"><i class="fas fa-lock"></i> Acesso Negado</h2>
          <p style="color: #ccc; font-family: sans-serif;">O seu conhecimento místico não é suficiente para ler este tomo.</p>
          <p style="color: #777; font-family: sans-serif;">(Requer Sintonia ${reqSintonia})</p>
          <div class="cryptic-text" style="margin-top: 20px; font-size: 2em; color: #ff5555;">
            Yog-Sothoth knows the gate. Yog-Sothoth is the gate.
          </div>
        </div>
      `);
    }
  }
}

Hooks.on("renderJournalPageSheet", applyCrypticJournal);
Hooks.on("renderJournalTextPageSheet", applyCrypticJournal);
Hooks.on("renderJournalSheet", applyCrypticJournal);

Hooks.on("renderItemSheet", (app, html, data) => {
  const docName = app.document?.name || "";
  const reqSintonia = checkSintonia(docName);
  
  if (reqSintonia !== null) {
    const actor = app.actor || game.user.character;
    const currentSintonia = actor ? (actor.system?.sintonia?.value || 0) : 0;
    
    // Procura o label que contém a palavra "Descrição" ou "Regras"
    const descLabel = html.find('label').filter(function() { return $(this).text().includes("Descrição") || $(this).text().includes("Regras"); });
    
    if (game.user.isGM || currentSintonia >= reqSintonia) {
      // Tem acesso
      if (descLabel.length && html.find('.sintonia-tag').length === 0) {
        descLabel.append(` <span class="sintonia-tag" style="color: #ff5555; font-weight: bold;">[Requer Sintonia ${reqSintonia}]</span>`);
      }
    } else {
      // Não tem acesso
      if (descLabel.length) {
        const editorContainer = descLabel.next('div'); // A div que envolve o editor fica logo após o label
        if (editorContainer.length) {
          editorContainer.empty();
          editorContainer.append(`
            <div style="padding: 20px; text-align: center; border: 1px dashed #ff5555; background: rgba(100,0,0,0.1); height: 100%;">
              <h3 style="color: #ff5555; margin: 0; font-family: sans-serif;"><i class="fas fa-lock"></i> Conhecimento Insuficiente</h3>
              <p style="color: #ccc; margin: 5px 0; font-family: sans-serif;">Sua mente não consegue compreender a natureza deste item.</p>
              <p style="color: #777; margin: 0; font-family: sans-serif;">(Requer Sintonia ${reqSintonia})</p>
              <div class="cryptic-text" style="margin-top: 10px; color: #ff5555;">
                Ph'nglui mglw'nafh Cthulhu R'lyeh wgah'nagl fhtagn.
              </div>
            </div>
          `);
        }
      }
    }
  }
});
