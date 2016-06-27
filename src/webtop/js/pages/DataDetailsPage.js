/**
 * Created by Administrator on 2016/6/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class DataDetailsPage extends Component {

    render(){
        const {lang,routes} = this.props;
        let url = this.getUrl();

        const data = [{
            url: url + 'pandect',
            label: lang.pandect,
            name: 'pandect'
        },{
            url: url + 'qualificationRate',
            label: lang.percentageOfPassReport,
            name: 'qualificationRate'
        },{
            url: url + 'sixSigmaChart',
            label: lang.sixSigmaPercentageOfPass,
            name: 'sixSigmaChart'
        },{
            url: url + 'cpPp',
            label: lang.cpCpkReport,
            name: 'cpPp'
        },{
            url: url + 'cii',
            label: lang.ciiReport,
            name: 'cii'
        },{
            url: url + 'productQualityReport',
            label: lang.productQualityReport,
            name: 'productQualityReport'
        },{
            url: url + 'paretoChart',
            label: lang.paretoChart,
            name: 'paretoChart'
        },{
            url: url + 'activityManagement',
            label: lang.activity,
            name: 'activityManagement'
        },{
            url: url + 'alarmEvents',
            label: lang.alarmMessages,
            name: 'alarmEvents'
        },{
            url: url + 'dataExporting',
            label: lang.dataExporting,
            name: 'dataExporting'
        },{
            url: url + 'monitoringManagement',
            label: lang.monitoringManagement,
            name: 'monitoringManagement'
        }];

        return(
            <div>
                <div className="v-chart-page">
                    <ThreeLevelNav data={data} routes={routes}></ThreeLevelNav>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes} = this.props;
        if(!routes[3]){
            let url = this.getUrl() + 'pandect';
            this.context.router.push(url);
        }
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        const {routes} = this.props;
        let part_id = '',region_id = '';
        if(!isNaN(parseInt(partId))){
            part_id = partId;
        }
        if(!isNaN(parseInt(regionId))){
            region_id = regionId;
        }
        let url = `/shops/${shopId}/parts/`;
        if(part_id){
            url = `/shops/${shopId}/parts/${part_id}/`;
        }
        if(region_id){
            url = `/shops/${shopId}/parts/${part_id}/regions/${region_id}/`;
        }
        if(routes[2]){
            url = url + routes[2].path + '/';
        }
        return url;
    }
}

DataDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: DataDetailsPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});