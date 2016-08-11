/**
 * Created by Administrator on 2016-6-28.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

function getNavData(url,lang){
    return [{
        url: url + 'sampleManagement',
        label: lang.sampleManagement,
        name: 'sampleManagement'
    },{
        url: url + 'recordSamples',
        label: lang.recordSamples,
        name: 'recordSamples'
    }];
}

class SamplesPage extends Component {

    render(){
        const {routes,lang} = this.props;
        let url = this.getUrl();
        const data = getNavData(url,lang);

        return(
            <div>
                <div className="v-chart-page">
                    <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes,lang} = this.props;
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

SamplesPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: SamplesPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});