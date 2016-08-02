/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

function getNavData(url,lang){
    return [{
        name: 'calibrations',
        url: url + 'calibrations',
        label: lang.calibrationRecord
    },{
        name: 'adjustments',
        url: url + 'adjustments',
        label: lang.adjustmentRecord
    },{
        name: 'relatedDimensions',
        url: url + 'relatedDimensions',
        label: lang.relatedDimension
    },{
        name: 'relatedParts',
        url: url + 'relatedParts',
        label: lang.relatedPart
    }];
}

class BenchmarkPage extends Component {

    render(){
        const {routes,lang} = this.props;
        let url = this.getUrl();
        const data = getNavData(url,lang);

        return(
            <div className="v-show-left-menu">
                <div className="v-page-content">
                    <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                    <div className="v-chart-page">
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes,lang} = this.props;
        if(!routes[3]){
            let url = this.getUrl();
            const data = getNavData(url,lang);
            this.context.router.push(data[0].url);
        }
    }

    getUrl(){
        const {shopId,stationId,fixtureId} = this.props.params;
        const {routes} = this.props;
        let url = `/shops/${shopId}/stations/`;
        if(stationId && !isNaN(parseInt(stationId))){
            url = `/shops/${shopId}/stations/${stationId}/`;
        }
        if(fixtureId && !isNaN(parseInt(fixtureId))){
            url = `/shops/${shopId}/stations/${stationId}/fixtures/${fixtureId}/`;
        }
        url = url + 'benchmark/';
        return url;
    }
}

BenchmarkPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: BenchmarkPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});