// Dungeon Loot Splitter - Phase 3

// Initialize application state
const STORAGE_KEY = "lootSplitterState";
let loot = [];
let partySize = 1;

const LootName = document.getElementById("lootName");
const LootValue = document.getElementById("lootValue");
const Quantity = document.getElementById("quantity");
const AddLootButton = document.getElementById("addLootButton");
const ValidationMessage = document.getElementById("validationMessage");

const LootRows = document.getElementById("lootRows");
const LootTable = document.getElementById("lootTable");
const NoLootMessage = document.getElementById("noLootMessage");
const TotalRow = document.getElementById("totalRow");
const TotalValue = document.getElementById("totalValue");

const PartySize = document.getElementById("partySize");
const SplitLootButton = document.getElementById("splitLootButton");
const SplitMessage = document.getElementById("splitMessage");
const SplitResults = document.getElementById("splitResults");
const SplitTotal = document.getElementById("splitTotal");
const LootPerMember = document.getElementById("lootPerMember");
const ResetButton = document.getElementById("resetButton");

function saveState()
{
    // Save the loot and last valid party size together
    const state = {
        loot: loot,
        partySize: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function restoreState()
{
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (savedState !== null)
    {
        try
        {
            const parsed = JSON.parse(savedState);

            // Check the saved structure before restoring data
            if (parsed !== null && typeof parsed === "object" && Array.isArray(parsed.loot))
            {
                for (let i = 0; i < parsed.loot.length; i++)
                {
                    const item = parsed.loot[i];

                    // Only restore loot items with valid properties
                    if (item !== null &&
                        typeof item === "object" &&
                        typeof item.name === "string" &&
                        item.name.trim() !== "" &&
                        Number.isFinite(item.value) &&
                        item.value >= 0 &&
                        Number.isInteger(item.quantity) &&
                        item.quantity >= 1)
                    {
                        loot.push(item);
                    }
                }

                if (Number.isInteger(parsed.partySize) && parsed.partySize >= 1)
                {
                    partySize = parsed.partySize;
                }
            }
        }
        catch (error)
        {
            // Use the default state if saved JSON cannot be parsed
            loot = [];
            partySize = 1;
        }
    }

    PartySize.value = partySize;
}

function addLoot()
{
    const name = LootName.value.trim();
    const valueInput = LootValue.value;
    const value = Number(valueInput);
    const quantity = Number(Quantity.value);

    // Validate inputs before changing the array
    if (name === "")
    {
        ValidationMessage.textContent = "Please enter a loot name.";
    }
    else if (valueInput === "" || !Number.isFinite(value) || value < 0)
    {
        ValidationMessage.textContent = "Please enter a valid loot value.";
    }
    else if (!Number.isInteger(quantity) || quantity < 1)
    {
        ValidationMessage.textContent = "Please enter a valid quantity.";
    }
    else
    {
        ValidationMessage.textContent = "";

        loot.push({ name: name, value: value, quantity: quantity });

        LootName.value = "";
        LootValue.value = "";
        Quantity.value = "";

        saveState();
        updateUI();
    }
}

function removeLoot(index)
{
    loot.splice(index, 1);
    saveState();
    updateUI();
}

function changePartySize()
{
    const party = Number(PartySize.value);

    // Keep the last valid party size when the input is invalid
    if (Number.isInteger(party) && party >= 1)
    {
        partySize = party;
        saveState();
    }

    updateUI();
}

function resetAll()
{
    // Clear application memory and restore default values
    loot = [];
    partySize = 1;
    PartySize.value = partySize;

    LootName.value = "";
    LootValue.value = "";
    Quantity.value = "";
    ValidationMessage.textContent = "";

    localStorage.removeItem(STORAGE_KEY);

    updateUI();
}

function updateUI()
{
    let total = 0;

    for (let i = 0; i < loot.length; i++)
    {
        total += loot[i].value * loot[i].quantity;
    }

    // Rebuild the list using the current array
    LootRows.innerHTML = "";

    for (let i = 0; i < loot.length; i++)
    {
        let row = document.createElement("div");
        row.className = "loot-row";

        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.textContent = loot[i].name;

        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.textContent = "$" + loot[i].value.toFixed(2);

        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.textContent = loot[i].quantity;

        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";

        let removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.type = "button";
        removeBtn.setAttribute("aria-label", "Remove " + loot[i].name);

        removeBtn.addEventListener("click", function()
        {
            removeLoot(i);
        });

        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        LootRows.appendChild(row);
    }

    TotalValue.textContent = total.toFixed(2);
    SplitTotal.textContent = total.toFixed(2);

    const party = Number(PartySize.value);

    // Control visibility based on the current data
    if (loot.length === 0)
    {
        NoLootMessage.classList.remove("hidden");
        LootTable.classList.add("hidden");
        TotalRow.classList.add("hidden");
        SplitResults.classList.add("hidden");
        SplitLootButton.disabled = true;
        SplitMessage.textContent = "";
    }
    else
    {
        NoLootMessage.classList.add("hidden");
        LootTable.classList.remove("hidden");
        TotalRow.classList.remove("hidden");

        // Loot can be added even if the party size isnt working
        if (!Number.isInteger(party) || party < 1)
        {
            SplitResults.classList.add("hidden");
            SplitLootButton.disabled = true;
            SplitMessage.textContent = "Please enter a valid party size.";
        }
        else
        {
            const split = total / party;

            LootPerMember.textContent = split.toFixed(2);
            SplitResults.classList.remove("hidden");
            SplitLootButton.disabled = false;
            SplitMessage.textContent = "";
        }
    }
}

// Update after each user action
AddLootButton.addEventListener("click", addLoot);
SplitLootButton.addEventListener("click", updateUI);
PartySize.addEventListener("input", changePartySize);
ResetButton.addEventListener("click", resetAll);

// Restore saved state before interface
restoreState();
updateUI();