/**
 * Created by Administrator on 2016-6-27.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class CorrelationPage extends Component {

    render(){
        const {routes,lang,parts, plants,params,appState} = this.props;
        let url = this.getUrl();
        const data = webtop.getCorrelationSubNav({appState,parts, plants,partId:params.partId,url,lang});

        return(
            <div className="v-relative-container">
                <ThreeLevelNav data={data} routes={routes} context={this.context}/>
                <div className="v-three-nav-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    getUrl(){
        const {partId,regionId} = this.props.params;
        const {routes} = this.props;
        let part_id = '',region_id = '';
        if(partId){
            part_id = partId;
        }
        if(regionId){
            region_id = regionId;
        }
        let url = `/parts/`;
        if(part_id){
            url = `/parts/${part_id}/`;
        }
        if(region_id){
            url = `/parts/${part_id}/regions/${region_id}/`;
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
        'parts',
        'plants',
        'appState'
    ],
    actionProps: [
    ]
});