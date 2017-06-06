/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Icon} from 'antd';

import NavMenu from '../components/NavMenu';

class IssueSolveNav extends Component {

    render() {
        const {lang,current,context,routes,appState} = this.props;
        let url = "/PSProcess/";
        const data = webtopUtility.getPSProcessSubNav({appState,url,lang});
        let selectKey = current;
        if(data && data.length){
            selectKey = current || data[0].id;
            data.forEach(item => {
                if(current.indexOf(item.id) != -1){
                    selectKey = item.id;
                }
            });
        }
        return (
            <div className='v-two-level-menu'>
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={selectKey} context={context} routes={routes} routeLevel={1}></NavMenu>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const { pendingIssues, listPendingIssuesCountRequest,routes} = this.props;
        if(routes && routes.length > 1 && routes[1].path.indexOf('PSProcess') != -1){
            if(!pendingIssues || !pendingIssues.length){
                listPendingIssuesCountRequest();
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: IssueSolveNav,
    stateProps: [
        'lang',
        'appState',
        'pendingIssues'
    ],
    actionProps: [
        'listPendingIssuesCountRequest'
    ]
});