export class DiceHelper {
  
  static async rollAttribute(actor, attributeKey) {
    const attrMap = {
      str: "Força", agi: "Agilidade", hlt: "Vigor",
      int: "Inteligência", wis: "Sabedoria", per: "Percepção"
    };
    const attrName = attrMap[attributeKey] || attributeKey.toUpperCase();
    const mod = actor.system.attributes[attributeKey].mod;

    const abilities = actor.items.filter(i => i.type === "ability");

    let optionsHtml = `<option value="">Nenhuma</option>`;
    for (let ab of abilities) {
      optionsHtml += `<option value="${ab.name}">${ab.name}</option>`;
    }

    const content = `
      <form>
        <div class="form-group">
          <label>Aplicar Habilidade?</label>
          <select id="ability-select">${optionsHtml}</select>
        </div>
      </form>
    `;

    new Dialog({
      title: `Teste de ${attrName}`,
      content: content,
      buttons: {
        roll: {
          label: "Rolar",
          callback: async (html) => {
            const selectedAbility = html.find('#ability-select').val();
            const bonus = selectedAbility ? 1 : 0;
            
            const roll = new Roll(`3d6 + @mod + @bonus`, { mod: mod, bonus: bonus });
            await roll.evaluate({async: true});
            
            const isSuccess = roll.total >= 13;
            const resultText = isSuccess ? "<span style='color: green; font-weight: bold;'>Sucesso!</span>" : "<span style='color: red; font-weight: bold;'>Falha!</span>";

            const tooltip = await roll.getTooltip();

            let flavorHtml = `<h3 style="border-bottom: 1px solid #ccc; margin-bottom: 5px; padding-bottom: 5px;">Teste de ${attrName}</h3>`;
            if (selectedAbility) {
              flavorHtml += `<p style="color: #666; font-style: italic; margin-bottom: 5px;">Habilidade: ${selectedAbility} (+1)</p>`;
            }

            const chatContent = `
              <div class="shadowlords roll attribute" style="font-family: sans-serif;">
                ${flavorHtml}
                <div style="font-size: 16px; margin-bottom: 5px;">
                  Total: <span style="font-size: 18px; font-weight: bold;">${roll.total}</span> (Alvo: 13)
                </div>
                ${tooltip}
                <div style="font-size: 16px;">${resultText}</div>
                ${!isSuccess ? `<button class="burn-pv" data-actor-id="${actor.id}" data-needed="${13 - roll.total}" style="margin-top: 10px; cursor: pointer;">Queimar ${13 - roll.total} PV para Sucesso</button>` : ""}
              </div>
            `;

            roll.toMessage({
              speaker: ChatMessage.getSpeaker({ actor: actor }),
              flavor: `Teste de ${attrName}`,
              content: chatContent
            });
          }
        }
      },
      default: "roll"
    }).render(true);
  }

  static async rollSpell(actor, spellItem) {
    const cost = spellItem.system.cost || 0;
    const currentStability = actor.system.stability.value;

    if (currentStability < cost) {
      ui.notifications.warn("Estabilidade insuficiente para conjurar essa manifestação!");
      return;
    }

    // Desconta o custo de estabilidade
    await actor.update({ "system.stability.value": currentStability - cost });

    // Determina o atributo mental mais alto
    const mentalAttributes = ["int", "wis", "per"];
    let bestMentalMod = -99;
    
    for (let key of mentalAttributes) {
      if (actor.system.attributes[key].mod > bestMentalMod) {
        bestMentalMod = actor.system.attributes[key].mod;
      }
    }

    // Checa a habilidade Ressonância
    let hasResonance = actor.items.some(i => i.type === "ability" && i.name.toLowerCase().includes("ressonância"));
    let bonus = hasResonance ? 1 : 0;

    const roll = new Roll(`3d6 + @mod + @bonus`, { mod: bestMentalMod, bonus: bonus });
    await roll.evaluate({async: true});

    const isSuccess = roll.total >= 13;
    const resultText = isSuccess ? "<span style='color: green; font-weight: bold;'>Sucesso!</span>" : "<span style='color: red; font-weight: bold;'>Falha!</span>";

    const tooltip = await roll.getTooltip();

    const content = `
      <div class="shadowlords roll spell" style="font-family: sans-serif;">
        <h3 style="border-bottom: 1px solid #ccc; margin-bottom: 5px; padding-bottom: 5px;">Conjuração: ${spellItem.name}</h3>
        <p style="color: #666; font-style: italic; margin-bottom: 5px;">Custo pago: ${cost} Estabilidade</p>
        <div style="font-size: 16px; margin-bottom: 5px;">
          Total: <span style="font-size: 18px; font-weight: bold;">${roll.total}</span> (Alvo: 13)
        </div>
        ${tooltip}
        <div style="font-size: 16px;">${resultText}</div>
        ${!isSuccess ? `<button class="burn-stability" data-actor-id="${actor.id}" data-needed="${13 - roll.total}" style="margin-top: 10px; cursor: pointer;">Queimar ${13 - roll.total} Estabilidade para Sucesso</button>` : ""}
      </div>
    `;

    roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: actor }),
      flavor: `Conjuração de ${spellItem.name}`,
      content: content
    });
  }

  static async rollWeaponAttack(actor, weaponItem) {
    const isMelee = weaponItem.system.weaponType !== "ranged";
    const mod = isMelee ? actor.system.attributes.str.mod : actor.system.attributes.agi.mod;
    
    // Skill bonus
    let bonus = 0;
    const reqSkill = weaponItem.system.requiredSkill ? weaponItem.system.requiredSkill.toLowerCase().trim() : "";
    if (reqSkill) {
      const hasSkill = actor.items.some(i => i.type === "ability" && i.name.toLowerCase().includes(reqSkill));
      if (hasSkill) bonus = 1;
    }

    const roll = new Roll(`3d6 + @mod + @bonus`, { mod: mod, bonus: bonus });
    await roll.evaluate({async: true});

    const isSuccess = roll.total >= 13;
    const resultText = isSuccess ? "<span style='color: green; font-weight: bold;'>Acerto!</span>" : "<span style='color: red; font-weight: bold;'>Erro!</span>";

    const tooltip = await roll.getTooltip();

    const content = `
      <div class="shadowlords roll attack" style="font-family: sans-serif;">
        <h3 style="border-bottom: 1px solid #ccc; margin-bottom: 5px; padding-bottom: 5px;">Ataque: ${weaponItem.name}</h3>
        <div style="font-size: 16px; margin-bottom: 5px;">
          Total: <span style="font-size: 18px; font-weight: bold;">${roll.total}</span> (Defesa Alvo base: 13)
        </div>
        ${tooltip}
        <div style="font-size: 16px;">${resultText}</div>
        ${!isSuccess ? `<button class="burn-pv" data-actor-id="${actor.id}" data-needed="${13 - roll.total}" style="margin-top: 10px; cursor: pointer;">Queimar ${13 - roll.total} PV para Acertar</button>` : ""}
        ${isSuccess ? `<button class="roll-damage" data-item-id="${weaponItem._id}" data-actor-id="${actor.id}" style="margin-top: 10px; cursor: pointer;"><i class="fas fa-tint"></i> Rolar Dano</button>` : ""}
      </div>
    `;

    roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: actor }),
      flavor: `Ataque com ${weaponItem.name}`,
      content: content
    });
  }

  static async rollWeaponDamage(actor, weaponItem) {
    const isMelee = weaponItem.system.weaponType !== "ranged";
    const mod = isMelee ? actor.system.attributes.str.mod : actor.system.attributes.agi.mod;
    const damageFormula = weaponItem.system.damage || "1d6";
    
    // Mínimo de 1 no dano
    const roll = new Roll(`max(1, ${damageFormula} + @mod)`, { mod: mod });
    await roll.evaluate({async: true});

    const tooltip = await roll.getTooltip();

    const content = `
      <div class="shadowlords roll damage" style="font-family: sans-serif;">
        <h3 style="border-bottom: 1px solid #ccc; margin-bottom: 5px; padding-bottom: 5px;">Dano: ${weaponItem.name}</h3>
        <div style="font-size: 16px; margin-bottom: 5px;">
          Dano Total: <span style="font-size: 18px; font-weight: bold; color: darkred;">${roll.total}</span>
        </div>
        ${tooltip}
      </div>
    `;

    roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: actor }),
      flavor: `Dano de ${weaponItem.name}`,
      content: content
    });
  }
}
