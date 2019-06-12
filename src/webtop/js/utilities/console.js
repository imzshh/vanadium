if (!window.console) {
    window.console = {
        log: function () {
        },

        info: function () {
        },

        warn: function () {
        },

        error: function () {
        },

        assert: function () {
        }
    }
}


if (!console.group)
{
    console.group = function (name) {
        console.log(name + " group start.");
    };

    console.groupEnd = function (name) {
        console.log(name + " group end.")
    }
}

