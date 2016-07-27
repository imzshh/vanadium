/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class CalibrationPage extends Component {

    render(){
        const {lang} = this.props;
        return (
            <div></div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: CalibrationPage,
    stateProps: [
        'lang'
    ],
    actionProps: []
});