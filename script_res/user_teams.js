var LOADED_TEAMS = { 1: '', 2: '' };
var SAVED_TEAMS = {};   //ALL_SETDEX_CUSTOM[gen] should handle saving the actual sets, while this just saves the team name and list of mons on said team

function loadSavedTeams() {
    if (localStorage['g' + gen + '_loadedteams'] != null)
        LOADED_TEAMS = JSON.parse(localStorage['g' + gen + '_loadedteams']);
    else {
        LOADED_TEAMS = { 1: '', 2: '' };
        localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
    }
    if (localStorage['g' + gen + '_userteams'] != null)
        SAVED_TEAMS = JSON.parse(localStorage['g' + gen + '_userteams']);
    else {
        SAVED_TEAMS = {};   //syntax is '[name]': [list of mons on team],
        localStorage['g' + gen + '_userteams'] = JSON.stringify(SAVED_TEAMS);
    }
}

function newTeam(pnum) {
    let teamName = 'Untitled ';
    let savedTeamsLength = Object.keys(SAVED_TEAMS).length + 1;
    let teamNameDupe = savedTeamsLength;
    while (teamName + teamNameDupe in SAVED_TEAMS) {
        teamNameDupe++;
    }
    saveTeam(pnum, teamName + teamNameDupe, []);
    reloadSidebar(pnum);
    checkVisibleButtons(pnum, true);
    if (LOADED_TEAMS[pnum] != "") {
        for (let i = SAVED_TEAMS[LOADED_TEAMS[pnum]].length + 1; i <= 6; i++) {
            $('#p' + pnum + '-slot' + i).hide();
        }
    }
    $('#p' + pnum + '-team-name').val(LOADED_TEAMS[pnum]);
    $('#p' + pnum + '-team-name').change();
    $("select.team-selector").find("option").remove().end().append("<option value=\"\">---</option>" + getSelectOptions(Object.keys(SAVED_TEAMS), true));
    $('#p' + pnum + '-team-select').val(LOADED_TEAMS[pnum]);
    $('#p' + pnum + '-team-select').trigger('change.select2');
    if (savedTeamsLength == 1) {
        $('#p' + (pnum % 2 + 1) + '-team-select').prop("selectedIndex", 0);
    }
}

function saveTeam(pnum, teamName, teamList, deleteOldName = false) {
    SAVED_TEAMS[teamName] = teamList;
    if (deleteOldName) {
        delete SAVED_TEAMS[LOADED_TEAMS[pnum]];
    }
    localStorage['g' + gen + '_userteams'] = JSON.stringify(SAVED_TEAMS);

    LOADED_TEAMS[pnum] = teamName;
    localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
}

function deleteTeam(pnum, isDeleteAll = false) {
    if ($.isEmptyObject(SAVED_TEAMS) && !isDeleteAll) {
        return;
    }
    else if (!isDeleteAll) {
        for (let i = 0; i < SAVED_TEAMS[LOADED_TEAMS[pnum]].length; i++) {
            deleteSet(SAVED_TEAMS[LOADED_TEAMS[pnum]][i], LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 1));
        }
        if (Object.keys(SAVED_TEAMS).length > 1) {
            delete SAVED_TEAMS[LOADED_TEAMS[pnum]];
        }
        else {
            SAVED_TEAMS = {};
        }
        localStorage['g' + gen + '_userteams'] = JSON.stringify(SAVED_TEAMS);
        LOADED_TEAMS[pnum] = '';
        localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
    }
    let savedTeamKeys = Object.keys(SAVED_TEAMS);
    let deletedTeamIndex = $('#p' + pnum + '-team-select').prop('selectedIndex');
    let teamSelectStr = '#p' + pnum + '-team-select';
    let teamNameStr = '#p' + pnum + '-team-name';
    let doubleLoaded = $('#p' + (pnum % 2 + 1) + '-team-select').prop('selectedIndex') == deletedTeamIndex && deletedTeamIndex > 0;
    if (doubleLoaded) {
        LOADED_TEAMS[pnum % 2 + 1] = LOADED_TEAMS[pnum];
        localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
        teamSelectStr += ', #p' + (pnum % 2 + 1) + '-team-select';
        teamNameStr += ', #p' + (pnum % 2 + 1) + '-team-name';
    }
    $("select.team-selector").find("option").remove().end().append("<option value=\"\">---</option>" + getSelectOptions(savedTeamKeys, true));
    if (savedTeamKeys.length > 0) {
        if (deletedTeamIndex > 1) {
            $(teamSelectStr).prop('selectedIndex', deletedTeamIndex - 1);
        }
        else {
            $(teamSelectStr).prop('selectedIndex', 1);
        }
        $(teamSelectStr).trigger('change.select2');
        let tempTeamName = $(teamSelectStr).val();
        LOADED_TEAMS[pnum] = tempTeamName;
        if (doubleLoaded) {
            LOADED_TEAMS[pnum % 2 + 1] = LOADED_TEAMS[pnum];
        }
        localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
        $(teamNameStr).val(tempTeamName);
        $(teamNameStr).change();
    }
    else {
        $(teamSelectStr).prop('selectedIndex', 0);
        $(teamSelectStr).trigger('change.select2');
        $(teamNameStr).val('');
    }
    reloadSidebar(pnum);
    checkVisibleButtons(pnum);
    if (doubleLoaded) {
        reloadSidebar(pnum % 2 + 1);
        checkVisibleButtons(pnum % 2 + 1);
    }
}

$("select.team-selector").bind("change", function () {
    let pnum = $(this).closest(".poke-info").attr("id")[1];
    let teamName = $(this).val();
    if (teamName == '' || teamName == '---') {
        LOADED_TEAMS[pnum] = '';
    }
    else if (teamName in SAVED_TEAMS) {
        LOADED_TEAMS[pnum] = teamName;
    }
    else {
        alert("UNEXPECTED: Team Name not in SAVED_TEAMS. Creating new team instead.");
        console.log("UNEXPECTED: Team Name not in SAVED_TEAMS.\nteamName: " + teamName + "\nSAVED_TEAMS: " + JSON.stringify(SAVED_TEAMS));
        newTeam(pnum);
    }
    localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
    reloadSidebar(pnum);
    checkVisibleButtons(pnum);
    if (LOADED_TEAMS[pnum] != "") {
        for (let i = SAVED_TEAMS[LOADED_TEAMS[pnum]].length + 1; i <= 6; i++) {
            $('#p' + pnum + '-slot' + i).hide();
        }
    }
    $('#p' + pnum + '-team-name').val(LOADED_TEAMS[pnum]);
    $('#p' + pnum + '-team-name').change();
});

////if this is revisited, doubledLoaded should be utilized
//$(".team-trigger").bind("change", function () {
//    if (teamQueue)
//        return;
//    let pnum = $(this).closest(".poke-info").attr("id")[1];
//    if ($('#p' + pnum).find('.transform').prop("checked")) {
//        return;
//    }
//    let fullSetName = $('#p' + pnum + ' input.set-selector').val();
//    let teamSyntaxIndex = fullSetName.indexOf(' Team Slot ');
//    if (teamSyntaxIndex != -1) {
//        let teamName = fullSetName.substring(fullSetName.indexOf("(") + 1, teamSyntaxIndex);
//        let teamSlot = parseInt(fullSetName[fullSetName.length - 2]);
//        if (!isNaN(teamSlot) && SAVED_TEAMS[LOADED_TEAMS[pnum]][teamSlot - 1] && teamName == LOADED_TEAMS[pnum]) {
//            autoSaveMonChanges(pnum, teamSlot, $(this));
//        }
//    }
//});

////autoSaveMonChanges is called every time a mon whose name matches the naming convention has its stats/item/ability/moves/etc changed.
////if this is revisited, doubledLoaded should be utilized
//function autoSaveMonChanges(pnum, slotnum, sourceElem = -1) {
//    var fullSetName = $('#p' + pnum + ' input.set-selector').val();
//    var setName = fullSetName.substring(fullSetName.indexOf("(") + 1, fullSetName.lastIndexOf(")"));
//    if (setName == LOADED_TEAMS[pnum] + ' Team Slot ' + slotnum) {
//        var displayName = fullSetName.substring(0, fullSetName.indexOf(" ("));
//        savecalc(new Pokemon($('#p' + pnum)), LOADED_TEAMS[pnum] + ' Team Slot ' + slotnum, '#p' + pnum, displayName);
//        //change image if conditions are met that would change the image
//        if (sourceElem !== -1 && imgChangeCriteria(displayName, sourceElem)) {
//            getSidebarImg('#p' + pnum + '-pkmn' + slotnum + '-img', displayName);
//        }
//    }
//}

function imgChangeCriteria(monName, sourceElem) {
    let finalBool = false;
    let megaStoneIndex = Object.values(MEGA_STONE_USER_LOOKUP).flat().indexOf(monName);
    //Kangaskhanite is only chosen because it's in every game with megas and thus will properly check for the presence of Megas
    if (((monName.includes("Zygarde") || megaStoneIndex !== -1) && items.includes('Kangaskhanite'))) {
        finalBool = true;
    }
    else if ((['Meloetta', 'Keldeo'].includes(monName) || (monName == 'Rayquaza' && 'Mega Rayquaza' in pokedex)) && sourceElem.hasClass('move-selector')) {
        finalBool = true;
    }
    else if ((monName == "Darmanitan" || (monName == "Greninja" && 'Ash-Greninja' in pokedex)) && sourceElem.hasClass('ability')) {
        finalBool = true;
    }
    else if (sourceElem.hasClass('gmax')) {
        finalBool = true;
    }
    //else if (sourceElem.hasClass('tera-type')) {
    //    finalBool = true;
    //}
    return finalBool;
}

//changeTeamName called for every onchange
function changeTeamName(pnum, teamName) {
    if (teamName == LOADED_TEAMS[pnum]) {
        return;
    }
    else if (teamName in SAVED_TEAMS && SAVED_TEAMS[teamName].length !== 0) {
        if (!(confirm('"' + teamName + '" already exists. Would you like to overwrite that team with this one?'))) {
            $('#p' + pnum + '-team-name').val(LOADED_TEAMS[pnum]);
            return;
        }
    }
    else if (teamName == '' || teamName == '---') {
        $('#p' + pnum + '-team-name').val(LOADED_TEAMS[pnum]);
        return;
    }

    var fullSetName = $('#p' + pnum + ' input.set-selector').val();
    var displayName = fullSetName.substring(0, fullSetName.indexOf(" ("));
    var loadedName = fullSetName.substring(fullSetName.indexOf("(") + 1, fullSetName.lastIndexOf(")"));
    var changedName = '';
    if (LOADED_TEAMS[pnum] != "") {
        for (var i = 0; i < SAVED_TEAMS[LOADED_TEAMS[pnum]].length; i++) {
            let oldSetName = LOADED_TEAMS[pnum] + " Team Slot " + (i + 1);
            let newSetName = teamName + " Team Slot " + (i + 1);
            //needs to reload localStorage; deleteSet is expected to handle it
            ALL_SETDEX_CUSTOM[gen][SAVED_TEAMS[LOADED_TEAMS[pnum]][i]][newSetName] = ALL_SETDEX_CUSTOM[gen][SAVED_TEAMS[LOADED_TEAMS[pnum]][i]][oldSetName];
            deleteSet(SAVED_TEAMS[LOADED_TEAMS[pnum]][i], oldSetName);
            //localStorage['custom_gen_' + gen] = JSON.stringify(ALL_SETDEX_CUSTOM[gen]);
            if (loadedName == oldSetName && SAVED_TEAMS[LOADED_TEAMS[pnum]][i] == displayName) {
                changedName = newSetName;
            }
        }
    }
    let doubleLoaded = LOADED_TEAMS[pnum] == LOADED_TEAMS[pnum % 2 + 1];
    saveTeam(pnum, teamName, SAVED_TEAMS[LOADED_TEAMS[pnum]], true);
    if (changedName !== '' && changedName !== '---') {
        loadPreset(`#p${pnum}`, displayName + ' (' + changedName + ')');
    }
    $("select.team-selector").find("option").remove().end().append("<option value=\"\">---</option>" + getSelectOptions(Object.keys(SAVED_TEAMS), true));
    $('#p' + pnum + '-team-select').val(teamName);
    $('#p' + pnum + '-team-select').trigger('change.select2');

    //reloadSidebar(pnum);      //probably unnecessary
    if (doubleLoaded) {
        fullSetName = $('#p' + (pnum % 2 + 1) + ' input.set-selector').val();
        displayName = fullSetName.substring(0, fullSetName.indexOf(" ("));
        loadedName = fullSetName.substring(fullSetName.indexOf("(") + 1, fullSetName.lastIndexOf(")") - 2);
        let expectIndex = fullSetName.substring(fullSetName.lastIndexOf(" ") + 1, fullSetName.lastIndexOf(")"));    //written like this in case of double digits in the future
        if (loadedName == LOADED_TEAMS[pnum % 2 + 1] + " Team Slot" && SAVED_TEAMS[teamName][expectIndex - 1] == displayName) {
            loadPreset(`#p${ pnum % 2 + 1}`, `${displayName} (${teamName} Team Slot ${expectIndex})`);
        }
        LOADED_TEAMS[pnum % 2 + 1] = LOADED_TEAMS[pnum];
        localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
        $('#p' + (pnum % 2 + 1) + '-team-select').val(teamName);
        $('#p' + (pnum % 2 + 1) + '-team-select').trigger('change.select2');
        $('#p' + (pnum % 2 + 1) + '-team-name').val(LOADED_TEAMS[pnum]);
    }
}

function addSidebarSlot(pnum) {
    var fullSetName = $('#p' + pnum + ' input.set-selector').val();
    var displayName = fullSetName.substring(0, fullSetName.indexOf(" ("));
    SAVED_TEAMS[LOADED_TEAMS[pnum]].push(displayName);
    saveTeam(pnum, LOADED_TEAMS[pnum], SAVED_TEAMS[LOADED_TEAMS[pnum]]);
    //localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
    var slotnum = SAVED_TEAMS[LOADED_TEAMS[pnum]].length;
    var spreadName = LOADED_TEAMS[pnum] + ' Team Slot ' + slotnum;
    savecalc(new Pokemon($('#p' + pnum)), spreadName, '#p' + pnum, displayName);
    var pID = '#p' + pnum + '-pkmn' + slotnum;
    $(pID).prop('title', displayName);
    getSidebarImg(pID + '-img', displayName);
    $('#p' + pnum + '-slot' + slotnum).show();
    checkVisibleButtons(pnum);
    if (LOADED_TEAMS[pnum] == LOADED_TEAMS[pnum % 2 + 1]) {
        LOADED_TEAMS[pnum % 2 + 1] = LOADED_TEAMS[pnum];
        pID = '#p' + (pnum % 2 + 1) + '-pkmn' + slotnum;
        $(pID).prop('title', displayName);
        getSidebarImg(pID + '-img', displayName);
        $('#p' + (pnum % 2 + 1) + '-slot' + slotnum).show();
        checkVisibleButtons(pnum % 2 + 1);
    }
}

function editSidebarSlot(pnum, slotnum) {
    var fullSetName = $('#p' + pnum + ' input.set-selector').val();
    var displayName = fullSetName.substring(0, fullSetName.indexOf(" ("));
    //Since autosave handles sets that match the loaded one, place a check here to save time
    //if (displayName == SAVED_TEAMS[LOADED_TEAMS[pnum]][slotnum - 1] && ~~(fullSetName.substring(fullSetName.indexOf(" Team Slot ") + 11, fullSetName.lastIndexOf(")"))) == slotnum) {
    //    return;
    //}
    var spreadName = LOADED_TEAMS[pnum] + ' Team Slot ' + slotnum;
    deleteSet(SAVED_TEAMS[LOADED_TEAMS[pnum]][slotnum - 1], spreadName);
    if (SAVED_TEAMS[LOADED_TEAMS[pnum]][slotnum - 1] != displayName) {  //only saves entering saveTeam
        SAVED_TEAMS[LOADED_TEAMS[pnum]][slotnum - 1] = displayName;
        saveTeam(pnum, LOADED_TEAMS[pnum], SAVED_TEAMS[LOADED_TEAMS[pnum]]);
    }
    savecalc(new Pokemon($('#p' + pnum)), spreadName, '#p' + pnum, displayName);
    var pID = '#p' + pnum + '-pkmn' + slotnum;
    $(pID).prop('title', displayName);
    getSidebarImg(pID + '-img', displayName);
    if (LOADED_TEAMS[pnum] == LOADED_TEAMS[pnum % 2 + 1]) {
        SAVED_TEAMS[LOADED_TEAMS[pnum % 2 + 1]][slotnum - 1] = displayName;
        if (fullSetName == $('#p' + (pnum % 2 + 1) + ' input.set-selector').val()) {
            loadPreset(`#p${pnum % 2 + 1}`, `${displayName} (${spreadName})`);
        }
        pID = '#p' + (pnum % 2 + 1) + '-pkmn' + slotnum;
        $(pID).prop('title', displayName);
        getSidebarImg(pID + '-img', displayName);
    }
}

function removeSidebarSlot(pnum, slotnum) {
    var monName = SAVED_TEAMS[LOADED_TEAMS[pnum]][slotnum - 1];
    var spreadName = LOADED_TEAMS[pnum] + ' Team Slot ' + slotnum;
    SAVED_TEAMS[LOADED_TEAMS[pnum]].splice(slotnum - 1, 1);
    saveTeam(pnum, LOADED_TEAMS[pnum], SAVED_TEAMS[LOADED_TEAMS[pnum]]);
    $('#p' + pnum + '-slot' + (SAVED_TEAMS[LOADED_TEAMS[pnum]].length + 1)).hide();
    deleteSet(monName, spreadName);
    shiftSidebar(pnum);
    checkVisibleButtons(pnum);
    reloadSidebar(pnum);
    if (LOADED_TEAMS[pnum] == LOADED_TEAMS[pnum % 2 + 1]) {
        SAVED_TEAMS[LOADED_TEAMS[pnum % 2 + 1]] = SAVED_TEAMS[LOADED_TEAMS[pnum]];
        $('#p' + (pnum % 2 + 1) + '-slot' + (SAVED_TEAMS[LOADED_TEAMS[pnum % 2 + 1]].length + 1)).hide();
        shiftSidebar(pnum % 2 + 1);
        checkVisibleButtons(pnum % 2 + 1);
        reloadSidebar(pnum % 2 + 1);
    }
}

function clearSidebar(pnum) {
    //let a = 2;
    if (confirm('Delete "' + LOADED_TEAMS[pnum] + '"?'))
        removeSidebarTeam(pnum);
}

function removeSidebarTeam(pnum) {
    if (LOADED_TEAMS[pnum] != '') {
        for (var i = SAVED_TEAMS[LOADED_TEAMS[pnum]].length; i > 0; i--) {
            removeSidebarSlot(pnum, i);
        }
        deleteTeam(pnum);
    }
}

function reloadSidebar(pnum) {
    var pID = '#p' + pnum + '-pkmn';
    var displayName, teamslot;
    if (LOADED_TEAMS[pnum] != "") {
        for (var i = 0; i < SAVED_TEAMS[LOADED_TEAMS[pnum]].length; i++) {
            displayName = SAVED_TEAMS[LOADED_TEAMS[pnum]][i];
            teamslot = pID + (i + 1);
            $(teamslot).prop('title', displayName);
            getSidebarImg(teamslot + '-img', displayName);
            $('#p' + pnum + '-slot' + (i + 1)).show();
        }
    }
}

//REPLACES loadSidebar(), NEEDS TO BE TESTED
function initialLoadSidebar() {
    if (localStorage['g' + gen + '_loadedteams']) {
        LOADED_TEAMS = JSON.parse(localStorage['g' + gen + '_loadedteams']);
        if (LOADED_TEAMS[1] == '') {
            $('#p1-team-select').prop("selectedIndex", 0);
        }
        if (LOADED_TEAMS[2] == '') {
            $('#p2-team-select').prop("selectedIndex", 0);
        }
    }
    else {
        newTeam(1);
        newTeam(2);
    }
    reloadSidebar(1);
    checkVisibleButtons(1);
    if (LOADED_TEAMS[1] != "") {
        for (let i = SAVED_TEAMS[LOADED_TEAMS[1]].length + 1; i <= 6; i++) {
            $('#p1-slot' + i).hide();
        }
    }
    $('#p1-team-name').val(LOADED_TEAMS[1] == '' || LOADED_TEAMS[1] == '---' ? '' : LOADED_TEAMS[1]);
    $('#p1-team-select').val(LOADED_TEAMS[1]);
    $('#p1-team-select').trigger('change.select2');
    reloadSidebar(2);
    checkVisibleButtons(2);
    if (LOADED_TEAMS[2] != "") {
        for (let i = SAVED_TEAMS[LOADED_TEAMS[2]].length + 1; i <= 6; i++) {
            $('#p2-slot' + i).hide();
        }
    }
    $('#p2-team-name').val(LOADED_TEAMS[2] == '' || LOADED_TEAMS[2] == '---' ? '' : LOADED_TEAMS[2]);
    $('#p2-team-select').val(LOADED_TEAMS[2]);
    $('#p2-team-select').trigger('change.select2');
}

function shiftSidebar(pnum) {
    //console.log(ALL_SETDEX_CUSTOM[gen]);
    var sidebar = SAVED_TEAMS[LOADED_TEAMS[pnum]];
    var tempHold = [{}, {}, {}, {}, {}, {},];
    var desyncStart = -1;
    for (var i = 0; i < sidebar.length; i++) {
        var tempMonSets = ALL_SETDEX_CUSTOM[gen][sidebar[i]];
        if (!(LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 1) in tempMonSets)) {
            desyncStart = i;
            break;
        }
    }
    if (desyncStart != -1) {
        for (var i = desyncStart; i < sidebar.length; i++) {
            tempHold[i] = ALL_SETDEX_CUSTOM[gen][sidebar[i]][LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 2)];
        }
        for (var i = desyncStart; i < sidebar.length; i++) {
            ALL_SETDEX_CUSTOM[gen][sidebar[i]][LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 1)] = tempHold[i];
            deleteSet(sidebar[i], LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 2));
        }
    }
    //console.log(ALL_SETDEX_CUSTOM[gen]);
}

function getSidebarImg(teamslotImgID, displayName) {
    let displayNameExceptions = ['Urshifu', 'Urshifu-Rapid-Strike', 'Meowstic-Mega', 'Meowstic-F-Mega'];
    let fallbackName = displayName;
    let setName = LOADED_TEAMS[teamslotImgID[2]] + ' Team Slot ' + teamslotImgID[8];
    let setDetails = setdex[displayName][setName];

    if (displayName in calcToShowdownFormes) {
        displayName = calcToShowdownFormes[displayName];
    }

    if (setDetails.item in MEGA_STONE_USER_LOOKUP && (MEGA_STONE_USER_LOOKUP[setDetails.item] == displayName)
        || (Array.isArray(MEGA_STONE_USER_LOOKUP[setDetails.item]) && MEGA_STONE_USER_LOOKUP[setDetails.item].includes(displayName))) {
        if (setDetails.item.includes(" Orb")) {
            displayName = displayName + '-Primal';
        }
        else if (displayName == "Floette-Eternal") {
            displayName = "Floette-Mega";
        }
        else if (displayName == "Tatsugiri") {
            displayName = "Tatsugiri-Curly-Mega";
        }
        else if (!(displayName.includes("Zygarde"))) {
            displayName = displayName + '-Mega';
            let checkMegaXYZ = setDetails.item.indexOf(" ");
            if (checkMegaXYZ != -1) {
                displayName = displayName + "-" + setDetails.item.substring(checkMegaXYZ + 1);
            }
        }
    }
    else if (displayName == "Rayquaza" && setDetails.moves.includes("Dragon Ascent") && "Mega Rayquaza" in pokedex) {
        displayName = "Rayquaza-Mega";
    }
    else if (displayName == "Meloetta" && setDetails.moves.includes("Relic Song")) {
        displayName = 'Meloetta-Pirouette';
    }
    else if (displayName == "Keldeo" && setDetails.moves.includes("Secret Sword")) {
        displayName = 'Keldeo-Resolute';
    }
    else if (displayName.includes("Darmanitan") && setDetails.ability == "Zen Mode") {
        displayName = displayName + "-Zen";
    }
    else if (displayName == "Greninja" && setDetails.ability == "Battle Bond" && "Ash-Greninja" in pokedex) {
        displayName = 'Greninja-Ash';
    }
    else if (setDetails.gmax_factor) {
        displayName = displayName + '-Gmax';
    }

    if (!(displayNameExceptions.includes(displayName))) {
        displayName = displayName.replace(' ', '-').replace(/\.|'/g, '').toLowerCase();
        $(teamslotImgID).prop('src', 'https://www.smogon.com/forums/media/minisprites/' + displayName + '.png')
            .on('error', function () {
                fallbackName = fallbackName.replace(' ', '-').replace(/\.|'/g, '').toLowerCase();
                $(teamslotImgID).prop('src', 'https://www.smogon.com/forums/media/minisprites/' + fallbackName + '.png')
                    .on('error', function () {
                        $(teamslotImgID).prop('src', 'image_res/empty-slot.png');
                    });
            });
    }
    else {
        let exceptionImgLinks = ['image_res/urshifu-single.png', 'image_res/urshifu-rapid.png', 'image_res/meowstic-mega-m.png', 'image_res/meowstic-mega-f.png',];
        $(teamslotImgID).prop('src', exceptionImgLinks[displayNameExceptions.indexOf(displayName)]);
    }
}

function checkVisibleButtons(pnum, startNewTeam = false) {
    var slotnum = LOADED_TEAMS[pnum] != "" ? SAVED_TEAMS[LOADED_TEAMS[pnum]].length : 0;
    let selectBlank = $("#p" + pnum + " select.team-selector").val();
    selectBlank = selectBlank == '---' || selectBlank == '';

    if ((slotnum == 6 || selectBlank) && !startNewTeam)
        $('#sb-add' + pnum).hide();
    else
        $('#sb-add' + pnum).show();

    if (selectBlank && !startNewTeam) {
        $('#exp-del' + pnum).hide();
        $('#p' + pnum + '-team-name').prop('disabled', true);
        $('#p' + pnum + '-team-group .sidebarSlot').hide();
    }
    else {
        $('#exp-del' + pnum).show();
        if (slotnum == 0)
            $(`#p${pnum}-export`).hide();
        else
            $(`#p${pnum}-export`).show();
        $('#p' + pnum + '-team-name').prop('disabled', false);
    }
    if (Object.keys(SAVED_TEAMS).length == 0) {
        $('#deleteAllTeamsButton').hide();
    }
    else {
        $('#deleteAllTeamsButton').show();
    }
}

function loadPreset(p, fullSetName) {
    $(p + " .set-selector").val(fullSetName);
    $(p + " .set-selector").change();
    $(p + " .set-selector").find('.select2-chosen').text(fullSetName);  //used when the dropdown list doesn't contain the set it's loading
}

function loadSidebarSlot(pnum, teamnum) {
    var speciesName = SAVED_TEAMS[LOADED_TEAMS[pnum]][teamnum - 1];
    if (speciesName in pokedex) {
        var slotName = speciesName + ' (' + LOADED_TEAMS[pnum] + ' Team Slot ' + teamnum + ')';
        var p = '#p' + pnum;
        loadPreset(p, slotName);
    }
    else {
        alert('This Pokémon is not available in this mode. Switch to National Dex mode to select this Pokémon.');
    }
}

function exportSidebarTeam(pnum) {
    var monName = '', setdexName = '', tempSet;
    var teamExportText = '';
    for (var i = 0; i < SAVED_TEAMS[LOADED_TEAMS[pnum]].length; i++) {
        monName = SAVED_TEAMS[LOADED_TEAMS[pnum]][i];
        setdexName = LOADED_TEAMS[pnum] + ' Team Slot ' + (i + 1);
        tempSet = setdex[monName][setdexName];
        tempSet.name = monName;
        teamExportText += exportset(tempSet) /*+ (i != SAVED_TEAMS[LOADED_TEAMS[pnum]].length - 1 ? "\n" : "")*/;
    }
    Clipboard_CopyTo(teamExportText);
}


//DO NOT FORGET TO ADD THESE TEAMS TO 'g[gen]_userteams' AND 'g[gen]_loadedteams' IN LOCAL STORAGE
function oldToNewTeamNames() {
    var LEFT_SIDEBAR_NAMES = ['Left Sidebar Slot 1', 'Left Sidebar Slot 2', 'Left Sidebar Slot 3', 'Left Sidebar Slot 4', 'Left Sidebar Slot 5', 'Left Sidebar Slot 6',];
    var RIGHT_SIDEBAR_NAMES = ['Right Sidebar Slot 1', 'Right Sidebar Slot 2', 'Right Sidebar Slot 3', 'Right Sidebar Slot 4', 'Right Sidebar Slot 5', 'Right Sidebar Slot 6',];
    for (let i = 1; i <= 10; i++) {
        let didChange = false;
        let tempTeamHold = { left: {}, right: {} };
        if (!($.isEmptyObject(ALL_SETDEX_CUSTOM[i]))) {
            for (mon in ALL_SETDEX_CUSTOM[i]) {
                for (let j = 0; j < 6; j++) {
                    if (LEFT_SIDEBAR_NAMES[j] in ALL_SETDEX_CUSTOM[i][mon]) {
                        ALL_SETDEX_CUSTOM[i][mon]['Calc 1 Team Slot ' + (j + 1)] = ALL_SETDEX_CUSTOM[i][mon][LEFT_SIDEBAR_NAMES[j]];
                        delete ALL_SETDEX_CUSTOM[i][mon][LEFT_SIDEBAR_NAMES[j]];
                        didChange = true;
                        tempTeamHold.left[j] = mon;
                    }
                    if (RIGHT_SIDEBAR_NAMES[j] in ALL_SETDEX_CUSTOM[i][mon]) {
                        ALL_SETDEX_CUSTOM[i][mon]['Calc 2 Team Slot ' + (j + 1)] = ALL_SETDEX_CUSTOM[i][mon][RIGHT_SIDEBAR_NAMES[j]];
                        delete ALL_SETDEX_CUSTOM[i][mon][RIGHT_SIDEBAR_NAMES[j]];
                        didChange = true;
                        tempTeamHold.right[j] = mon;
                    }
                }
            }
            if (didChange) {
                LOADED_TEAMS = { 1: '', 2: '' };
                SAVED_TEAMS = {};
                localStorage["custom_gen_" + i] = JSON.stringify(ALL_SETDEX_CUSTOM[i]);
                if (!($.isEmptyObject(tempTeamHold.left))) {
                    SAVED_TEAMS['Calc 1'] = [];
                }
                if (!($.isEmptyObject(tempTeamHold.right))) {
                    SAVED_TEAMS['Calc 2'] = [];
                }
                for (let j = 0; j < 6; j++) {
                    if (j in tempTeamHold.left) {
                        SAVED_TEAMS['Calc 1'].push(tempTeamHold.left[j]);
                    }
                    if (j in tempTeamHold.right) {
                        SAVED_TEAMS['Calc 2'].push(tempTeamHold.right[j]);
                    }
                }
                if ('Calc 1' in SAVED_TEAMS) {
                    LOADED_TEAMS[1] = 'Calc 1';
                    localStorage['g' + i + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
                    localStorage['g' + i + '_userteams'] = JSON.stringify(SAVED_TEAMS);
                }
                if ('Calc 2' in SAVED_TEAMS) {
                    LOADED_TEAMS[2] = 'Calc 2';
                    localStorage['g' + i + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
                    localStorage['g' + i + '_userteams'] = JSON.stringify(SAVED_TEAMS);
                }
            }
            localStorage.removeItem(`g${i}_sidebars`);
        }
    }
    localStorage["team_names_updated"] = "true";
}

function fixTeamConversion() {
    for (let i = 1; i <= 10; i++) {
        if (`g${i}_loadedteams` in localStorage || `g${i}_userteams` in localStorage) {
            let tempLoaded = JSON.parse(localStorage[`g${i}_loadedteams`]);
            let tempSaved = JSON.parse(localStorage[`g${i}_userteams`]);
            let tempCustomGen = `custom_gen_${i}` in localStorage ? JSON.parse(localStorage[`custom_gen_${i}`]) : -1;
            let changeLoaded = false, changeSaved = false;
            if (tempCustomGen == -1) {
                for (teamName in tempSaved) {
                    tempSaved[teamName] = [];
                }
                changeSaved = true;
            }
            if (tempLoaded[1] != "" && !(tempLoaded[1] in tempSaved)) {
                tempLoaded[1] = '';
                changeLoaded = true;
            }
            if (tempLoaded[2] != "" && !(tempLoaded[2] in tempSaved)) {
                tempLoaded[2] = '';
                changeLoaded = true;
            }
            if (!changeSaved && !($.isEmptyObject(tempSaved))) {
                for (let teamName in tempSaved) {
                    let spliceList = [];
                    for (let j = 0; j < tempSaved[teamName].length; j++) {
                        if (!(tempSaved[teamName][j] in tempCustomGen) || !(`${teamName} Team Slot ${j + 1}` in tempCustomGen[tempSaved[teamName][j]])) {
                            spliceList.push(tempSaved[teamName].indexOf(tempSaved[teamName][j]));
                        }
                    }
                    spliceList.sort().reverse();
                    for (let idx of spliceList) {
                        tempSaved[teamName].splice(idx, 1);
                        changeSaved = true;
                    }
                }
            }
            if (changeSaved) {
                localStorage[`g${i}_userteams`] = JSON.stringify(tempSaved);
            }
            if (changeLoaded) {
                localStorage[`g${i}_loadedteams`] = JSON.stringify(tempLoaded);
            }
        }
    }
    localStorage['fix_update_issue'] = "true";
}

function deleteAllTeams() {
    if (!confirm("WARNING: this will delete ALL saved teams and remove their corresponding custom sets. This cannot be undone. Continue?")) {
        return;
    }
    for (let key in SAVED_TEAMS) {
        let teamEntry = SAVED_TEAMS[key];
        if (teamEntry.length) {
            for (let i = 0; i < teamEntry.length; i++) {
                deleteSet(teamEntry[i], `${key} Team Slot ${i + 1}`);
            }
        }
    }
    SAVED_TEAMS = {};
    localStorage['g' + gen + '_userteams'] = JSON.stringify(SAVED_TEAMS);
    LOADED_TEAMS = { 1: '', 2: '' };
    localStorage['g' + gen + '_loadedteams'] = JSON.stringify(LOADED_TEAMS);
    deleteTeam(1, true);

    //reloadSidebar(1);
    //checkVisibleButtons(1);
    //reloadSidebar(2);
    //checkVisibleButtons(2);
}
