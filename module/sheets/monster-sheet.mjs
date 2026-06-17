export class ShadowlordsMonsterSheet extends ActorSheet {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["shadowlords", "sheet", "monster"],
      template: "systems/shadowlords/templates/monster-sheet.html",
      width: 500,
      height: 600,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "stats" }]
    });
  }

  getData() {
    const context = super.getData();
    const actorData = this.actor.toObject(false);
    context.system = actorData.system;
    
    // Categorize items safely
    context.weapons = [];
    context.armors = [];
    context.spells = [];
    context.abilities = [];
    context.gear = [];
    for (let i of this.actor.items) {
      if (i.type === "weapon") context.weapons.push(i);
      else if (i.type === "armor") context.armors.push(i);
      else if (i.type === "spell") context.spells.push(i);
      else if (i.type === "ability") context.abilities.push(i);
      else if (i.type === "gear") context.gear.push(i);
    }
    
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);

    if (!this.isEditable) return;

    // Item actions
    html.find('.item-toggle').click(this._onItemToggle.bind(this));
    html.find('.item-roll').click(this._onItemRoll.bind(this));
    html.find('.item-damage').click(this._onItemDamage.bind(this));
    html.find('.item-create').click(this._onItemCreate.bind(this));
    html.find('.item-edit').click(ev => {
      const li = $(ev.currentTarget).parents(".item");
      const item = this.actor.items.get(li.data("itemId"));
      item.sheet.render(true);
    });
    html.find('.item-delete').click(ev => {
      const li = $(ev.currentTarget).parents(".item");
      this.actor.deleteEmbeddedDocuments("Item", [li.data("itemId")]);
      li.slideUp(200, () => this.render(false));
    });
  }

  async _onItemCreate(event) {
    event.preventDefault();
    const header = event.currentTarget;
    const type = header.dataset.type;
    const itemData = {
      name: `Novo ${type.capitalize()}`,
      type: type,
      system: {}
    };
    return await Item.create(itemData, {parent: this.actor});
  }

  async _onItemToggle(event) {
    event.preventDefault();
    const li = $(event.currentTarget).parents(".item");
    const item = this.actor.items.get(li.data("itemId"));
    await item.update({"system.equipped": !item.system.equipped});
  }

  async _onItemRoll(event) {
    event.preventDefault();
    const li = $(event.currentTarget).parents(".item");
    const item = this.actor.items.get(li.data("itemId"));
    // Import helper dynamically
    const { DiceHelper } = await import("../helpers/dice.mjs");

    if (item.type === "spell") {
      await DiceHelper.rollSpell(this.actor, item);
    } else if (item.type === "weapon") {
      await DiceHelper.rollWeaponAttack(this.actor, item);
    }
  }

  async _onItemDamage(event) {
    event.preventDefault();
    const li = $(event.currentTarget).parents(".item");
    const item = this.actor.items.get(li.data("itemId"));
    // Import helper dynamically
    const { DiceHelper } = await import("../helpers/dice.mjs");

    if (item.type === "weapon") {
      await DiceHelper.rollWeaponDamage(this.actor, item);
    }
  }
}
