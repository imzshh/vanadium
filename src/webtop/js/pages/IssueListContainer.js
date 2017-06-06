import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as issueApi from '../apis/issueApi';

import ThreeLevelNav from '../components/ThreeLevelNav';

class IssueListContainer extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showType: null,
            issues: null
        };
    }

    render(){
        const {routes,lang,appState} = this.props;
        let url = `/PSProcess/issues/`;
        const data = webtopUtility.getIssueListSubNav({appState,url,lang});
        const divStyle = {
            position: 'relative',
            top: '30px',
            left: 0,
            padding: '0 10px',
            width: '100%',
            height: '100%'
        };

        return(
            <div>
                <ThreeLevelNav data={data} routes={routes} context={this.context}></ThreeLevelNav>
                <div style={divStyle}>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }
    }

}

IssueListContainer.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: IssueListContainer,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});