if (!console.group)
{
    console.group = function (name) {
        console.log(name + " group start.");
    };

    console.groupEnd = function (name) {
        console.log(name + " group end.")
    }
}

