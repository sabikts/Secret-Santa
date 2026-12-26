
// Get HTML elements

const nameInput = document.getElementById("nameInput");
const addButton = document.getElementById("addButton");
const participantList = document.getElementById("participantList");

const personOne = document.getElementById("personOne");
const personTwo = document.getElementById("personTwo");
const pairButton = document.getElementById("pairButton");
const pairMessage = document.getElementById("pairMessage");

const drawButton = document.getElementById("drawButton");
const result = document.getElementById("result");


// Store participants

let participants = [];


// Add a participant

addButton.addEventListener("click", function() {

    const name = nameInput.value.trim();

    if (name === "") {
        alert("Please enter a name!");
        return;
    }

    if (participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert("This participant already exists!");
        return;
    }

    participants.push({
        name: name,
        spouse: null
    });

    nameInput.value = "";

    updatePage();

});


// Update participant list and dropdowns

function updatePage() {

    participantList.innerHTML = "";

    participants.forEach(function(person) {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent = person.name +
            (person.spouse ? " and " + person.spouse : "");

        li.appendChild(details);

        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove";
        removeButton.className = "remove-button";

        removeButton.addEventListener("click", function() {

            // Remove the person's spouse pairing too

            if (person.spouse) {

                const spouse = participants.find(
                    p => p.name === person.spouse
                );

                if (spouse) {
                    spouse.spouse = null;
                }

            }

            participants = participants.filter(
                p => p.name !== person.name
            );

            updatePage();

        });

        li.appendChild(removeButton);

        participantList.appendChild(li);

    });


    // Update spouse selection dropdowns

    personOne.innerHTML = '<option value="">Select first person</option>';
    personTwo.innerHTML = '<option value="">Select their spouse</option>';

    participants.forEach(function(person) {

        const optionOne = document.createElement("option");
        optionOne.value = person.name;
        optionOne.textContent = person.name;

        const optionTwo = document.createElement("option");
        optionTwo.value = person.name;
        optionTwo.textContent = person.name;

        personOne.appendChild(optionOne);
        personTwo.appendChild(optionTwo);

    });

    result.innerHTML = "";
    pairMessage.textContent = "";

}


// Pair two participants

pairButton.addEventListener("click", function() {

    const nameOne = personOne.value;
    const nameTwo = personTwo.value;

    if (!nameOne || !nameTwo) {
        alert("Please select both participants.");
        return;
    }

    if (nameOne === nameTwo) {
        alert("A person cannot be paired with themselves!");
        return;
    }

    const first = participants.find(p => p.name === nameOne);
    const second = participants.find(p => p.name === nameTwo);

    if (first.spouse || second.spouse) {
        alert("One of these participants is already paired!");
        return;
    }

    // Create a two-way spouse relationship

    first.spouse = second.name;
    second.spouse = first.name;

    pairMessage.textContent =
        "❤️ " + first.name + " and " + second.name +
        " are now paired!";

    personOne.value = "";
    personTwo.value = "";

    updatePage();

});


// Randomize an array

function shuffle(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];

    }

    return shuffled;

}


// Generate valid Secret Santa assignments

function generateAssignments() {

    const assignments = {};
    const usedRecipients = new Set();

    // Randomize participant order

    const givers = shuffle(participants);

    function assignNext() {

        if (Object.keys(assignments).length === participants.length) {
            return true;
        }

        // Find the unassigned person with the fewest valid choices

        let selectedGiver = null;
        let availableChoices = null;

        for (const giver of givers) {

            if (assignments[giver.name]) {
                continue;
            }

            const choices = shuffle(participants.filter(recipient => {

                return recipient.name !== giver.name &&
                    recipient.name !== giver.spouse &&
                    !usedRecipients.has(recipient.name);

            }));

            if (availableChoices === null ||
                choices.length < availableChoices.length) {

                selectedGiver = giver;
                availableChoices = choices;

            }

        }

        if (!selectedGiver || availableChoices.length === 0) {
            return false;
        }

        // Try each available recipient

        for (const recipient of availableChoices) {

            assignments[selectedGiver.name] = recipient.name;

            usedRecipients.add(recipient.name);

            if (assignNext()) {
                return true;
            }

            // Backtrack if this choice does not work

            delete assignments[selectedGiver.name];

            usedRecipients.delete(recipient.name);

        }

        return false;

    }

    return assignNext() ? assignments : null;

}


// Draw Secret Santa

drawButton.addEventListener("click", function() {

    if (participants.length < 3) {
        alert("You need at least three participants.");
        return;
    }

    const assignments = generateAssignments();

    if (!assignments) {

        alert(
            "No valid assignment is possible with these couple restrictions. " +
            "Please review your participants and couples."
        );

        return;

    }


    result.innerHTML = "<h2>🎅 Secret Santa Assignments</h2>";

    participants.forEach(function(person) {

        const paragraph = document.createElement("p");

        paragraph.textContent =
            person.name + " → " + assignments[person.name];

        result.appendChild(paragraph);

    });

});
