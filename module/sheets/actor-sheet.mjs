import { DiceHelper } from "../helpers/dice.mjs";

export class ShadowlordsActorSheet extends ActorSheet {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["shadowlords", "sheet", "actor"],
      template: "systems/shadowlords/templates/actor-sheet.html",
      width: 600,
      height: 800,
      tabs: [{ navSelector: ".sheet-tabs", contentSelector: ".sheet-body", initial: "attributes" }]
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
    
    // Compute equipped items
    context.equippedWeapons = context.weapons.filter(w => w.system.equipped);

    const attrMap = {
      str: "FOR", agi: "AGI", hlt: "VIG",
      int: "INT", wis: "SAB", per: "PER"
    };

    // Compute signed modifiers for attributes to avoid Handlebars helper issues
    if (context.system.attributes) {
      for (let key of Object.keys(context.system.attributes)) {
        const mod = context.system.attributes[key].mod;
        context.system.attributes[key].modString = mod >= 0 ? `+${mod}` : `${mod}`;
        context.system.attributes[key].label = attrMap[key] || key.toUpperCase();
      }
    }
    
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);

    if (!this.isEditable) return;

    // Roll Attribute
    html.find('.rollable').click(this._onRoll.bind(this));
    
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
    if (item.type === "weapon") {
      await DiceHelper.rollWeaponDamage(this.actor, item);
    }
  }

  async _onRoll(event) {
    event.preventDefault();
    const element = event.currentTarget;
    const dataset = element.dataset;

    if (dataset.rollType === "attribute") {
      const attribute = dataset.attribute;
      await DiceHelper.rollAttribute(this.actor, attribute);
    }
  }

  async _onDropItemCreate(itemData) {
    // Ensure itemData is an array
    itemData = itemData instanceof Array ? itemData : [itemData];
    
    let itemsToCreate = [];
    let updates = {};

    for (let d of itemData) {
      if (d.type === "origin") {
        updates["system.origin"] = d.name;
      } else if (d.type === "occupation") {
        updates["system.occupation"] = d.name;
      } else {
        itemsToCreate.push(d);
      }
    }

    if (!foundry.utils.isEmpty(updates)) {
      await this.actor.update(updates);
    }

    if (itemsToCreate.length > 0) {
      return super._onDropItemCreate(itemsToCreate);
    }
    return [];
  }
}
