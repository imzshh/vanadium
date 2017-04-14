/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import MakeReportBox from '../components/MakeReportBox';

class MakeReportPage extends Component {

    render(){
        return (
            <div className="v-app-wrap">
                <div className="v-main-container">
                    <MakeReportBox />
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});