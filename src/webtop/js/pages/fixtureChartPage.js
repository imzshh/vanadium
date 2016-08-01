/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import * as api from '../apis/fixtureChartApi';

class FixtureChartPage extends Component {

    render(){
        const {routes,lang} = this.props;
        return(
            <div className="v-fixture-chart-content">
                工装图
            </div>
        )
    }

    componentWillMount(){
        this.getFixtureSummaries();
    }
    
    getFixtureReport(stationId){
        let options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport'
        };
        api.getFixtureReport(options).then(({request,body}) => {

        }).catch(err => {
            this.props.setError(err);
        });
    }

    getFixtureSummaries(){
        let options = {
            fixtureIds: [1]
        };
        api.getFixtureSummaries(options).then(({request,body}) => {

        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: FixtureChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});