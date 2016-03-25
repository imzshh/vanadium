import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';


class TendencyPage extends Component{
    render() {
        return (
            <div>
                TendencyPage
            </div>
        )
    }
}
TendencyPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: TendencyPage,
    stateProps: [
        'lang',
    ],
    actionProps: [

    ]
});
