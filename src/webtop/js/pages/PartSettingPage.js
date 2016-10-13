/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

function getNavData(url,lang){
    return [{
        url: url + 'partPermissions',
        label: lang.permissionsManagement,
        name: 'partPermissions'
    },{
        url: url + 'alarmSetting',
        label: lang.alarmSetting,
        name: 'alarmSetting'
    },{
        url: url + 'monitoringManagement',
        label: lang.monitoringManagement,
        name: 'monitoringManagement'
    }];
}

class PartSettingPage extends Component {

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
        if(partId){
            part_id = partId;
        }
        if(regionId){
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

PartSettingPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartSettingPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});