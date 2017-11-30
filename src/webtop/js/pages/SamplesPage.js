/**
 * Created by Administrator on 2016-6-28.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class SamplesPage extends Component {

    render(){
        const {routes,lang,parts, plants,params,appState} = this.props;
        let url = this.getUrl();
        const data = webtop.getSamplesSubNav({appState,parts, plants,partId:params.partId,url,lang});

        return(
            <div className="v-relative-container">
                <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                <div className="v-three-nav-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    getUrl(){
        const {partId} = this.props.params;
        const {routes} = this.props;
        let url =  `/parts/${partId}/`;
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
        'lang',
        'parts',
        'plants',
        'appState'
    ],
    actionProps: [
    ]
});