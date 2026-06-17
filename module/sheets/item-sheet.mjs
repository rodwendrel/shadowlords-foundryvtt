export class ShadowlordsItemSheet extends ItemSheet {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["shadowlords", "sheet", "item"],
      template: "systems/shadowlords/templates/item-sheet.html",
      width: 500,
      height: 400
    });
  }

  getData() {
    const context = super.getData();
    const itemData = this.item.toObject(false);
    context.system = itemData.system;
    
    // Explicitly add context variables for {{editor}} helper
    context.owner = this.item.isOwner;
    context.editable = this.isEditable;
    
    return context;
  }

  activateListeners(html) {
    super.activateListeners(html);
    if (!this.isEditable) return;
    
    html.find('.roll-durability').click(this._onRollDurability.bind(this));
  }

  async _onRollDurability(event) {
    event.preventDefault();
    const formula = this.item.system.reductionFormula;
    if (!formula) return;

    try {
      const roll = new Roll(formula);
      await roll.evaluate({ async: true });
      
      await this.item.update({
        "system.durability.max": roll.total,
        "system.durability.value": roll.total
      });

      roll.toMessage({
        speaker: ChatMessage.getSpeaker({ actor: this.item.actor }),
        flavor: `Durabilidade Rolada para ${this.item.name}`
      });
    } catch (e) {
      ui.notifications.error("Fórmula de redução inválida.");
    }
  }
}
