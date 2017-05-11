/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';

class TimeControl extends Component {

    render(){
        const {lang,data} = this.props;
        return(
            <div>

            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: TimeControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});