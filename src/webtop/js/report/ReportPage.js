/**
 * Created by benyue.liu on 2017/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class ReportPage extends Component {

    render(){
        return (
            <div className="v-app-wrap">
                {this.props.children}
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: ReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
})