/**
 * Created by benyue.liu on 2016/10/19.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,message} from 'antd';

import IssueSolveNav from '../components/IssueSolveNav';

class ProblemSolvingProcessPage extends Component {

    render(){
        const {lang,params,routes,users} = this.props;
        let current = '';
        if(routes && routes[2]){
            current = routes[2].path;
        }
        if(!users.count()){
            return null;
        }
        return (
            <div className="v-parts-page">
                <IssueSolveNav context={this.context} current={current} routes={routes} params={params}/>
                <div className="v-ps-process-page">
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtop.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount(){
        const {users,userListDataRequest,groups,listGroupsRequest,partGroups,parts,listPartsRequest} = this.props;
        if(!users.count()){
            userListDataRequest();
        }
        if(!groups || !groups.count()){
            listGroupsRequest();
        }
        if(!partGroups || !partGroups.count() || !parts || !parts.count()){
            listPartsRequest();
        }
    }
}

ProblemSolvingProcessPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ProblemSolvingProcessPage,
    stateProps: [
        'lang',
        'appState',
        'users',
        'groups',
        'partGroups',
        'parts'
    ],
    actionProps: [
        'userListDataRequest',
        'listGroupsRequest',
        'listPartsRequest'
    ]
});