/**
 * Created by Administrator on 2016-6-27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class CorrelationPage extends Component {

    render(){
        const {routes,lang,groups,params,appState} = this.props;
        let url = this.getUrl();
        const data = webtop.getCorrelationSubNav({appState,groups,partId:params.partId,url,lang});

        return(
            <div className="v-page-content">
                <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                <div className="v-chart-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    // componentWillMount(){
    //     const {routes,lang,groups,params,appState} = this.props;
    //     if(routes && routes.length == 2){
    //         let url = this.getUrl();
    //         const data = webtop.getCorrelationSubNav({appState,groups,partId:params.partId,url,lang});
    //         if(data && data.length){
    //             this.context.router.push(data[0].url);
    //         }
    //     }
    // }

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

CorrelationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: [
        'lang',
        'groups',
        'appState'
    ],
    actionProps: [
    ]
});