/**
 * Created by Administrator on 2016/6/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

function getNavData(url,lang){
    return [{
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
        url: url + 'productQuality',
        label: lang.productQualityReport,
        name: 'productQuality'
    },{
        url: url + 'pareto',
        label: lang.paretoChart,
        name: 'pareto'
    },{
        url: url + 'activityManagement',
        label: lang.activity,
        name: 'activityManagement'
    },{
        url: url + 'alarmSetting',
        label: lang.alarmSetting,
        name: 'alarmSetting'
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
}

class DataDetailsPage extends Component {

    render(){
        const {lang,routes} = this.props;
        let url = this.getUrl();

        const data = getNavData(url,lang);

        return(
            <div className="v-page-content">
                <ThreeLevelNav data={data} routes={routes} context={this.context} url={url}></ThreeLevelNav>
                <div className="v-chart-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {routes,lang} = nextProps;
        if(routes && routes.length == 2){
            let url = this.getUrl();
            const data = getNavData(url,lang);
            this.context.router.push(data[0].url);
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