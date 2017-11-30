/**
 * Created by Administrator on 2016/6/21.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class DataDetailsPage extends Component {

    render(){
        const {lang,routes,parts, plants,params,appState} = this.props;
        let url = this.getUrl();

        const data = webtop.getDetailsSubNav({appState,parts, plants,partId:params.partId,url,lang});

        return(
            <div className="v-relative-container">
                <ThreeLevelNav data={data} routes={routes} context={this.context} url={url}/>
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

DataDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: DataDetailsPage,
    stateProps: [
        'lang',
        'parts',
        'plants',
        'appState'
    ],
    actionProps: [
    ]
});