/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

class FixtureChartPage extends Component {

    render(){
        const {routes,lang} = this.props;
        return(
            <div>
                <div className="v-chart-page">
                    工装图
                </div>
            </div>
        )
    }
    
}

export default reduxUtility.connectComponent({
    component: FixtureChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});