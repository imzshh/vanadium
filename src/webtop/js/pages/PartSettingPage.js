/**
 * Created by benyue.liu on 2016/10/11.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class PartSettingPage extends Component {

    render(){
        const {lang,routes,parts, plants,appState} = this.props;
        const {partId} = this.props.params;
        let url = this.getUrl();
        
        const data = webtop.getPartSettingSubNav({appState,parts, plants,partId,url,lang});
      
        return(
            <div className="v-relative-container">
                <ThreeLevelNav data={data} routes={routes} context={this.context} url={url}></ThreeLevelNav>
                <div className="v-three-nav-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    getUrl(){
        const { partId } = this.props.params;
        const { routes } = this.props;
        let url = `/parts/${partId}/`;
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
        'lang',
        'parts',
        'plants',
        'appState'
    ],
    actionProps: [
    ]
});